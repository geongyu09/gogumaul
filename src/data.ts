/* ===== 함께한 날짜 ===== */
export const FIRST_DAY = new Date(2026, 6, 13) // 처음 만난 날: 2026. 07. 13

/* 첫날을 1일로 세는 날짜 계산 (예: 7.13 → 7.31 = 19일) */
export const daysTogether = (today: Date = new Date()): number => {
  const from = new Date(FIRST_DAY.getFullYear(), FIRST_DAY.getMonth(), FIRST_DAY.getDate())
  const to = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.round((to.getTime() - from.getTime()) / 86_400_000) + 1
}

/* ===== 사진 =====
   src/assets/photos 폴더에 사진을 넣으면 벽과 순간 장면에 자동으로 반영된다.
   파일 이름이 YYYYMMDD로 시작하면(예: 20260729_103925.jpg)
   같은 날짜의 순간 장면에 그 사진이 걸린다. */
const photoModules = import.meta.glob('./assets/photos/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
}) as Record<string, string>

interface PhotoEntry {
  path: string
  url: string
  date: string | null
}

const PHOTO_ENTRIES: PhotoEntry[] = Object.keys(photoModules)
  .sort()
  .map(path => {
    const m = path.match(/\/(\d{4})(\d{2})(\d{2})[^/]*$/)
    return { path, url: photoModules[path], date: m ? `${m[1]}. ${m[2]}. ${m[3]}` : null }
  })

export const PHOTOS: string[] = PHOTO_ENTRIES.map(e => e.url)

/* 순간에 걸 사진: photo로 파일 이름을 직접 지정하거나, 날짜가 같은 사진을 자동으로 찾는다 */
export const photoFor = (moment: Moment): string | undefined => {
  if (moment.photo) {
    const hit = PHOTO_ENTRIES.find(e => e.path.endsWith('/' + moment.photo))
    if (hit) return hit.url
  }
  return PHOTO_ENTRIES.find(e => e.date === moment.date)?.url
}

/* ===== 플레이스홀더 팔레트 (사진이 없는 자리를 채우는 색) ===== */
export const PALETTES: ReadonlyArray<readonly [string, string]> = [
  ['#6d3f5c', '#8a5570'], ['#8a5570', '#b0688a'], ['#3c2f4d', '#5b4a72'],
  ['#946037', '#c98d4e'], ['#c98d4e', '#eec27a'], ['#4a3550', '#6d3f5c'],
  ['#2b2438', '#4a3550'], ['#7a4a3a', '#a86a4e'], ['#5b4a72', '#7d6a9a'],
  ['#a86a4e', '#d9a066'],
]

export const grad = (i: number): string => {
  const p = PALETTES[i % PALETTES.length]
  const deg = 115 + (i * 37) % 60
  return `linear-gradient(${deg}deg, ${p[0]}, ${p[1]})`
}

export interface Moment {
  date: string
  text: string
  photo?: string // assets/photos 안의 파일 이름
}

/* 날짜·문구·사진은 자유롭게 고쳐 쓰세요.
   photo를 비워도 파일 이름이 YYYYMMDD로 시작하는 사진은 같은 날짜의 순간에 자동으로 걸립니다. */
export const MOMENTS: Moment[] = [
  { date: '2026. 07', text: '노래 듣고 제목을 맞히던 첫 번째 데일리', photo: 'IMG_8995.jpg' },
  { date: '2026. 07', text: '다 같이 둘러앉아 피자를 나눠 먹던 날', photo: 'IMG_8996.jpg' },
  { date: '2026. 07', text: '온몸으로 뛰고 웃었던 피구 데일리', photo: 'IMG_7593.jpg' },
  { date: '2026. 07', text: '큰 화면 앞에서 겨루던 게임왕 데일리', photo: '1000046259.jpg' },
  { date: '2026. 07', text: '눈에 불을 켜고 찾아다니던 메차 카멜레온 데일리', photo: 'IMG_9138.jpg' },
]
