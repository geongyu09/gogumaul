import { daysTogether, grad, PHOTOS } from '../data'

const ROW_CLASSES = ['row-a', 'row-b', 'row-c', 'row-d']
const TILES_PER_ROW = 12

/* 사진을 벽에 고르게 흩어 놓는다. 사진이 늘어날수록 빈 타일이 줄어든다. */
const PHOTO_STEP = PHOTOS.length
  ? Math.max(1, Math.floor(TILES_PER_ROW / Math.min(PHOTOS.length, TILES_PER_ROW)))
  : 0

const tilePhoto = (r: number, i: number): string | undefined => {
  if (!PHOTOS.length) return undefined
  if ((i + r * 3) % PHOTO_STEP !== 0) return undefined
  return PHOTOS[(r * TILES_PER_ROW + i) % PHOTOS.length]
}

export default function WallScene({ active }: { active: boolean }) {
  return (
    <section className={`scene wall${active ? ' active' : ''}`}>
      <div className="wall-rows">
        {ROW_CLASSES.map((cls, r) => (
          <div key={cls} className={`row ${cls}`}>
            {/* 무한 루프용으로 같은 타일을 두 번 이어 붙인다 */}
            {[0, 1].map(dup =>
              Array.from({ length: TILES_PER_ROW }, (_, i) => {
                const n = r * TILES_PER_ROW + i
                const url = tilePhoto(r, i)
                return (
                  <div
                    key={`${dup}-${i}`}
                    className="tile"
                    style={
                      url
                        ? { backgroundImage: `url(${url})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                        : { background: grad(n) }
                    }
                  >
                    {!url && `photo ${String(n + 1).padStart(3, '0')}`}
                  </div>
                )
              }),
            )}
          </div>
        ))}
      </div>
      <div className="wall-line">
        <strong>우리가 함께한 {daysTogether()}일</strong>
        <span>2026. 07. 13 — 오늘 · 사진 {PHOTOS.length}장</span>
      </div>
    </section>
  )
}
