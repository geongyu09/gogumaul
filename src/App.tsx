import { useEffect, useRef, useState } from 'react'
import IntroScene from './components/IntroScene'
import WallScene from './components/WallScene'
import MomentScene from './components/MomentScene'
import EndingScene from './components/EndingScene'
import { MOMENTS } from './data'

/* 장면별 자동 재생 시간(ms). 0이면 자동 전환 없음(엔딩) */
const DURATIONS = [7500, 13000, ...MOMENTS.map(() => 5200), 0]
const LAST = DURATIONS.length - 1

export default function App() {
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hideCursor, setHideCursor] = useState(false)
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  /* ===== 자동 전환: 장면이 바뀔 때마다 경과 시간을 새로 잰다 ===== */
  useEffect(() => {
    const dur = DURATIONS[idx]
    let raf = 0
    let last = performance.now()
    let elapsed = 0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = now - last
      last = now
      if (pausedRef.current || dur <= 0) return
      elapsed += dt
      if (elapsed >= dur) setIdx(i => Math.min(i + 1, LAST))
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [idx])

  /* ===== 키보드 조작 ===== */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault()
        setPaused(p => !p)
      } else if (e.code === 'ArrowRight') {
        setIdx(i => Math.min(i + 1, LAST))
      } else if (e.code === 'ArrowLeft') {
        setIdx(i => Math.max(i - 1, 0))
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  /* ===== 커서 자동 숨김 ===== */
  useEffect(() => {
    let timer = 0
    const wake = () => {
      setHideCursor(false)
      clearTimeout(timer)
      timer = window.setTimeout(() => setHideCursor(true), 3000)
    }
    addEventListener('mousemove', wake)
    wake()
    return () => {
      removeEventListener('mousemove', wake)
      clearTimeout(timer)
    }
  }, [])

  const appClass = ['app', paused && 'paused', hideCursor && 'hide-cursor']
    .filter(Boolean)
    .join(' ')

  return (
    <div className={appClass}>
      <IntroScene active={idx === 0} />
      <WallScene active={idx === 1} />
      {MOMENTS.map((m, i) => (
        <MomentScene key={`${m.date}-${i}`} moment={m} index={i} active={idx === i + 2} />
      ))}
      <EndingScene active={idx === LAST} paused={paused} />

      <div className="dots">
        {DURATIONS.map((_, i) => (
          <i key={i} className={i === idx ? 'on' : undefined} />
        ))}
      </div>
      <div className="pause-badge">PAUSED</div>
    </div>
  )
}
