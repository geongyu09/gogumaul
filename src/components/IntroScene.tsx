const TITLE_CHARS = ['고', '구', '마', '을']

export default function IntroScene({ active }: { active: boolean }) {
  return (
    <section className={`scene intro${active ? ' active' : ''}`}>
      <div className="intro-emoji" aria-hidden="true">🍠</div>
      <h1 className="intro-title" aria-label="고구마을">
        {TITLE_CHARS.map((ch, i) => (
          <span key={i} className="ch">{ch}</span>
        ))}
      </h1>
      <p className="intro-sub">2026. 07. 13 — 2026. 07. 31 · 마지막 날</p>
      <p className="hint">SPACE 일시정지 · ← → 이동</p>
    </section>
  )
}
