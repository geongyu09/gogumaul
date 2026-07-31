import { useEffect, useRef, useState } from 'react'
import { PALETTES, PHOTOS } from '../data'

interface Particle {
  sx: number
  sy: number
  tx: number
  ty: number
  size: number
  color: string
  photo: number
  delay: number
}

const ease = (t: number) => 1 - Math.pow(1 - t, 3)

/* 모자이크 조각에 쓸 사진 원본 (한 번만 로드해서 재사용) */
const IMAGES: HTMLImageElement[] = PHOTOS.map(url => {
  const img = new Image()
  img.src = url
  return img
})

interface Props {
  active: boolean
  paused: boolean
}

export default function EndingScene({ active, paused }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [done, setDone] = useState(false)
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let particles: Particle[] = []
    let start = 0
    let raf = 0
    let pausedAt = 0

    /* 사진을 조각 크기의 정사각형으로 미리 잘라 두어 매 프레임 그리기를 가볍게 한다 */
    let tileSize = 0
    const tiles: Array<HTMLCanvasElement | null> = IMAGES.map(() => null)

    function makeTile(i: number) {
      const img = IMAGES[i]
      if (!tileSize || !img.complete || !img.naturalWidth) return
      const s = Math.ceil(tileSize)
      const tile = document.createElement('canvas')
      tile.width = s
      tile.height = s
      const tctx = tile.getContext('2d')!
      const side = Math.min(img.naturalWidth, img.naturalHeight)
      tctx.drawImage(
        img,
        (img.naturalWidth - side) / 2,
        (img.naturalHeight - side) / 2,
        side,
        side,
        0,
        0,
        s,
        s,
      )
      tiles[i] = tile
    }

    const loadHandlers: Array<[HTMLImageElement, () => void]> = []
    IMAGES.forEach((img, i) => {
      if (img.complete) return
      const onLoad = () => makeTile(i)
      img.addEventListener('load', onLoad)
      loadHandlers.push([img, onLoad])
    })

    function buildTargets() {
      const W = (canvas!.width = innerWidth * devicePixelRatio)
      const H = (canvas!.height = innerHeight * devicePixelRatio)
      canvas!.style.width = innerWidth + 'px'
      canvas!.style.height = innerHeight + 'px'

      const off = document.createElement('canvas')
      off.width = W
      off.height = H
      const octx = off.getContext('2d')!
      const fs = Math.min(W * 0.19, H * 0.42)
      octx.font = `900 ${fs}px "Apple SD Gothic Neo","Malgun Gothic",sans-serif`
      octx.textAlign = 'center'
      octx.textBaseline = 'middle'
      octx.fillStyle = '#fff'
      octx.fillText('고구마을', W / 2, H * 0.42)

      const data = octx.getImageData(0, 0, W, H).data
      /* fs는 이미 물리 픽셀 기준이므로 dpr은 최소 간격에만 곱한다 */
      const step = Math.max(7 * devicePixelRatio, Math.round(fs / 26)) | 0
      const pts: Array<[number, number]> = []
      for (let y = 0; y < H; y += step)
        for (let x = 0; x < W; x += step)
          if (data[(y * W + x) * 4 + 3] > 128) pts.push([x, y])
      return { pts, size: step * 0.72 }
    }

    function draw() {
      raf = requestAnimationFrame(draw)
      if (pausedRef.current) {
        if (!pausedAt) pausedAt = performance.now()
        return
      }
      if (pausedAt) {
        start += performance.now() - pausedAt
        pausedAt = 0
      }
      const t = performance.now() - start
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height)
      let allDone = true
      for (const p of particles) {
        const k = Math.max(0, Math.min(1, (t - p.delay) / 3000))
        if (k < 1) allDone = false
        const e = ease(k)
        const x = p.sx + (p.tx - p.sx) * e
        const y = p.sy + (p.ty - p.sy) * e
        ctx!.globalAlpha = 0.25 + 0.75 * e
        const tile = p.photo >= 0 ? tiles[p.photo] : null
        if (tile) {
          ctx!.drawImage(tile, x - p.size / 2, y - p.size / 2, p.size, p.size)
        } else {
          ctx!.fillStyle = p.color
          ctx!.fillRect(x - p.size / 2, y - p.size / 2, p.size, p.size)
        }
      }
      ctx!.globalAlpha = 1
      if (allDone) setDone(true)
    }

    function startMosaic() {
      cancelAnimationFrame(raf)
      const { pts, size } = buildTargets()
      tileSize = size
      IMAGES.forEach((_, i) => makeTile(i))
      const W = canvas!.width
      const H = canvas!.height
      particles = pts.map(([tx, ty], i) => {
        const edge = i % 4
        const r = Math.random()
        let sx: number, sy: number
        if (edge === 0) { sx = -60; sy = r * H }
        else if (edge === 1) { sx = W + 60; sy = r * H }
        else if (edge === 2) { sx = r * W; sy = -60 }
        else { sx = r * W; sy = H + 60 }
        const p = PALETTES[(i * 7) % PALETTES.length]
        return {
          sx, sy, tx, ty, size,
          color: i % 2 ? p[0] : p[1],
          photo: PHOTOS.length ? (i * 7) % PHOTOS.length : -1,
          delay: Math.random() * 1400,
        }
      })
      setDone(false)
      start = performance.now()
      pausedAt = 0
      draw()
    }

    startMosaic()
    const onResize = () => startMosaic()
    addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', onResize)
      loadHandlers.forEach(([img, fn]) => img.removeEventListener('load', fn))
      setDone(false)
    }
  }, [active])

  return (
    <section className={`scene ending${active ? ' active' : ''}`}>
      <canvas id="mosaic" ref={canvasRef} />
      <p className={`ending-line${done ? ' show' : ''}`}>
        모든 순간이 모여, 고구마을이 되었습니다
        <small>그동안 고마웠습니다 · 2026. 07. 31</small>
      </p>
    </section>
  )
}
