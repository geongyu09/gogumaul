# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

"고구마을 — 마지막 날": 전체 화면 자동 재생 슬라이드쇼 웹앱. React 19 + TypeScript + Vite로 만든 단일 페이지이며, 라우팅·상태관리 라이브러리·테스트 없이 최소 구성으로 되어 있다. UI 텍스트와 코드 주석은 한국어를 사용한다.

## 명령어

```bash
npm run dev      # 개발 서버 (Vite, HMR)
npm run build    # tsc -b 타입 체크 후 vite build → dist/
npm run lint     # eslint .
npm run preview  # 빌드 결과 미리보기
```

테스트는 없다.

## 아키텍처

핵심 구조는 **모든 장면(scene)이 항상 마운트된 상태에서 `App.tsx`의 `idx` 하나로 활성 장면을 고르는 방식**이다. 장면 전환 애니메이션은 React가 아니라 CSS(`.scene` / `.scene.active`, `src/index.css`)가 담당한다.

- 장면 순서: `IntroScene` → `WallScene`(사진 벽) → `MomentScene` × MOMENTS 개수 → `EndingScene`(canvas 모자이크 파티클)
- `App.tsx`의 `DURATIONS` 배열이 장면별 자동 전환 시간(ms)을 정한다. `MOMENTS.map(() => 5200)`으로 순간 장면 개수에 자동으로 맞춰지고, 마지막 `0`은 자동 전환 없음(엔딩)을 뜻한다. 장면을 추가/제거할 때 이 배열과 렌더링 순서가 어긋나지 않도록 주의.
- 조작: Space 일시정지, ←/→ 이동, 마우스 3초 정지 시 커서 숨김. 일시정지는 `pausedRef`를 통해 rAF 루프와 `EndingScene` 캔버스 애니메이션 양쪽에 전달된다.

### 콘텐츠는 전부 `src/data.ts`에서 관리

코드 수정 없이 내용을 바꾸는 것이 이 파일의 설계 의도다.

- `MOMENTS`: 순간 장면의 날짜·문구·사진. 항목을 추가하면 `MomentScene`과 `DURATIONS`가 자동으로 늘어난다.
- 사진: `src/assets/photos/`에 파일을 넣으면 `import.meta.glob`으로 자동 수집되어 벽·순간 장면에 반영된다. 파일 이름이 `YYYYMMDD`로 시작하면 같은 날짜(`YYYY. MM. DD` 형식)의 moment에 자동으로 걸리고, `Moment.photo`로 파일 이름을 직접 지정할 수도 있다(`photoFor` 참고).
- 사진이 없는 자리는 `PALETTES`/`grad()` 그라디언트 플레이스홀더로 채운다.
- `FIRST_DAY`/`daysTogether()`: 함께한 날짜 계산(첫날을 1일로 센다).

### 스타일

전역 CSS 파일 하나(`src/index.css`)에 장면별 클래스로 정리되어 있다. 색은 `:root`의 CSS 변수(고구마 팔레트: `--night`, `--flesh`, `--skin` 등)를 사용하고, 등장 애니메이션은 `.active` 클래스가 붙을 때 발동하는 keyframes 방식이다. 새 장면을 만들 때도 이 패턴(`.scene` 공통 + `.active` 트리거)을 따른다.
