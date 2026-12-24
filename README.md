<div align="center">
  <img src="public/images/home-logo-440.webp" alt="GMOK" width="200" />

  <p>리그 오브 레전드 <b>내전 전적</b> 서비스의 프론트엔드</p>

  <a href="https://gmok.kr">gmok.kr</a>
</div>

---

일반 전적 사이트와 달리 솔로랭크·일반 게임은 다루지 않습니다. 클랜원이 직접 치른 내전의
리플레이(`.rofl`) 파일을 업로드하면 그 경기만 파싱되어, 디스코드 서버(클랜) 단위로 전적·통계·
랭킹이 쌓입니다.

![소환사 전적 화면](src/assets/aboutImages/dashboard.png)

## 주요 기능

| | |
|---|---|
| **경기 상세** | 10인 스코어보드를 아이템·룬·스펠까지. KDA, 킬 관여율, 가한/받은 피해, 시야 점수 |
| **챔피언 통계** | 챔피언별 판수·승률·KDA. 포지션 필터와 기간 필터(최근·시즌·월 범위) |
| **상대전적 (H2H)** | 맞대결 승률, 라인 매치업, 듀오 조합 승률, 연승·연패 흐름 |
| **클랜 랭킹** | 클랜 전체 단위의 챔피언·유저 랭킹. 부계정은 본계정에 합산 |
| **대회** | 대회 생성, 팀 편성, 신청·승인, 경기 배정, 순위표 |
| **클랜 관리** | 업로드 권한, 클랜원 상태, 부계정 연결 |

### 경기 상세

10인 스코어보드를 빌드·KDA·관여율·가한/받은 피해·시야까지 그대로 펼쳐 봅니다.

![경기 상세](src/assets/aboutImages/feature-match-detail.png)

### 챔피언 통계

포지션과 기간으로 좁혀 판수·승률·KDA를 정렬합니다.

![챔피언 통계](src/assets/aboutImages/feature-champ-stats.png)

### 상대전적 (H2H)

특정 상대와의 누적 우위, 라인 매치업, 평균 지표 비교, 연승·연패 흐름을 봅니다.

![상대전적](src/assets/aboutImages/feature-h2h.png)

## 시작하기

### 요구 사항

- Node.js 22.19 이상 — E2E 서버로 쓰는 wrangler가 요구합니다
- 백엔드 API 서버 — 로그인과 데이터 조회 모두 백엔드가 필요합니다

### 설치와 실행

```bash
npm install
npm run dev             # http://localhost:3000
```

### 환경 변수

`.env`에 다음 네 개가 필요합니다.

| 키 | 설명 |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | 백엔드 API 주소. 인증 쿠키를 주고받으므로 CORS 허용 목록에 프론트 주소가 등록돼 있어야 합니다 |
| `NEXT_PUBLIC_DDRAGON_VERSION` | 챔피언·아이템 이미지를 받아올 Data Dragon 버전. 최신 버전은 [versions.json](https://ddragon.leagueoflegends.com/api/versions.json)에서 확인합니다 |
| `NEXT_PUBLIC_SITE_URL` | 메타 태그의 정규 주소 |
| `NEXT_PUBLIC_DISCORD_BOT_INSTALL_URL` | "클랜 등록" 버튼이 여는 봇 초대 링크. 개발·운영 봇이 달라 환경마다 값이 다릅니다. 비우면 지원 서버 초대 링크로 연결됩니다. 빌드할 때 값이 코드에 들어가므로 바꾼 뒤 다시 빌드해야 합니다 |

제품 분석(PostHog)은 운영 환경에만 다음 값을 넣습니다. `NEXT_PUBLIC_POSTHOG_KEY`가 비어 있으면 아무 데이터도 보내지 않으므로, 로컬·dev에서는 비워 둡니다.

| 키 | 설명 |
|---|---|
| `NEXT_PUBLIC_POSTHOG_KEY` | PostHog 프로젝트 API 키(`phc_...`) |
| `NEXT_PUBLIC_POSTHOG_HOST` | PostHog 수집 주소. 비우면 US 리전(`https://us.i.posthog.com`)을 씁니다 |

로컬에서 dev API를 쓰려면 `.env.local`에 `NEXT_PUBLIC_API_BASE_URL=http://localhost:3000`과 `API_PROXY_TARGET=https://dev-api.gmok.kr`을 넣습니다. 이 설정은 `npm run dev`에서만 동작합니다. `npm start`는 `/api` 요청을 넘겨주지 않으므로, 빌드 결과를 확인할 때는 `NEXT_PUBLIC_API_BASE_URL`에 실제 API 주소를 넣고 다시 빌드합니다.

## 스크립트

```bash
npm run dev          # 개발 서버
npm run build        # 배포용 정적 파일을 out/에 생성
npm run build:static # build와 같음 (Cloudflare 빌드 명령)
npm start            # 빌드 결과(out/)를 Cloudflare 로컬 서버로 실행
npm run lint         # ESLint
npm run format       # Prettier
npm test             # 단위 테스트 (Jest)
npm run test:watch   # 단위 테스트를 파일 변경마다 다시 실행
npm run test:e2e     # E2E 테스트 (Playwright, API mock)
npm run test:e2e:ui  # E2E 테스트를 Playwright UI 모드로 실행
```

커밋 시 husky pre-commit 훅이 `npm run build && npm run lint`를 실행합니다. 타입 오류나 lint
오류가 있으면 커밋이 막힙니다. 테스트는 훅에서 돌지 않고, PR을 올리면
GitHub Actions(`.github/workflows/test.yml`)가 단위 테스트와 E2E를 돌립니다.

## 테스트

### 단위 테스트 (Jest)

`*.test.ts(x)` 파일을 대상 파일 옆에 둡니다. 환경은 jsdom이고 시간대는 `Asia/Seoul`로 고정돼
있습니다. 컴포넌트와 훅은 Testing Library로 테스트합니다. 여러 테스트가 함께 쓰는
모집 데이터와 React Query 래퍼는 `src/testUtils/`에 있고, 모집 데이터는 E2E도 씁니다.

### E2E 테스트 (Playwright)

처음 한 번 브라우저를 설치합니다.

```bash
npx playwright install chromium
```

`e2e/*.spec.ts`가 `page.route`로 만든 가짜 응답으로 화면 흐름을 확인합니다. 먼저 빌드한
결과(`out/`)를 Cloudflare 로컬 서버(wrangler)로 `localhost:3100`에 직접 띄우므로 `npm run dev`가 없어도 됩니다. `.next`를 같이 쓰므로 같은 폴더의
`npm run dev`나 `npm run build`와 동시에 돌리지 않습니다. 실패한 테스트의 trace와 리포트는
`test-results/`, `playwright-report/`에 남습니다(`npx playwright show-report`).

- 코드를 고친 뒤에는 E2E를 다시 실행해야 반영됩니다. UI 모드도 껐다가 다시 켭니다
- E2E가 만든 빌드는 실제 API에 연결되지 않습니다. `npm start`를 쓰려면 `npm run build`를 다시 합니다
- `test`와 `expect`는 `@playwright/test`가 아니라 `e2e/fixtures.ts`에서 가져옵니다
- 등록하지 않은 `/api/**` 요청은 모두 404로 끝나 실제 서버로 새지 않습니다. 필요한 API만
  `page.route(path("/api/..."), ...)`로 등록하고 응답은 `envelope(data)`로 감쌉니다
- 로그인 상태는 `test.use({ auth: "member" })`로 바꿉니다. `guest`(기본)·`member`·`noGuild`가 있고,
  클랜 역할은 `guildRole`로 정합니다

## 기술 스택

- **Next.js 16** (App Router, 정적 export) · **React 19** · TypeScript
- **TanStack Query v5** + **axios**
- **PostHog** — 제품 분석. 이벤트 이름과 호출은 `src/utils/analytics.ts`에 모아 둡니다
- **Tailwind CSS** — 색상 토큰은 `src/styles/colors.js` 한 곳에서 관리합니다
- **Jest** + **Testing Library** — 단위 테스트
- **Playwright** — E2E 테스트

## 구조

```
src/
├── app/          # 라우트 (제목·색인 설정·레이아웃만 두고 본문은 features에서 가져온다)
├── components/   # 범용 UI (layout, form, modal, ui)
├── features/     # 도메인 단위 컴포넌트, 페이지 본문(*Page.tsx)
├── services/     # API 레이어
├── hooks/        # React Query 훅, 주소·이동 훅(navigation/)
├── data/types/   # 타입 정의
├── utils/        # 유틸리티
└── styles/       # 전역 CSS, 색상 팔레트
```

### 라우트와 정적 배포

`npm run build`가 페이지마다 HTML을 만들고 Cloudflare가 그 파일을 그대로 내려줍니다. 실행 중인
Next.js 서버는 없습니다. 모든 페이지에 공통인 태그는 `src/app/layout.tsx`에, 헤더·푸터와
React Query 설정은 `src/app/providers.tsx`에 있습니다.

`/recruits/[recruitId]` 같은 동적 주소는 빌드할 때 값을 알 수 없어 `_`를 넣은 파일 하나만 만들고,
`public/_redirects`가 실제 주소를 그 파일로 연결합니다. 동적 주소를 새로 만들 때는 다음을 함께 고칩니다.

1. `page.tsx`에 `generateStaticParams`를 두고 값을 `_`로 돌려줍니다
2. `public/_redirects`에 화면, 이동용 데이터(`.txt`), 미리 받기(`__next.*`) 규칙을 추가합니다
3. `e2e/routes.spec.ts`의 주소 목록에 추가합니다

같은 자리에 있는 고정 주소(`/recruits/new` 등)와 목록 페이지의 미리 받기 파일(`/recruits/__next.*`)은
동적 규칙에 걸리므로, 그보다 위에 자기 자신으로 보내는 규칙을 둡니다. 개발 서버는 이 규칙을 쓰지
않으므로 `npm run build` 뒤 `npm start`로 확인합니다.

### API 레이어

`src/services/apiService.ts`가 axios를 감싸고 이 앱의 규약만 담당합니다.

- **인증**: 백엔드가 심는 `session_uid` 쿠키. `withCredentials`로 실려 갑니다
- **실패는 예외**: `ApiError`를 던지며 `status`와 백엔드 Problem Details의 `type`을 함께 싣습니다.
  읽기는 React Query의 `isError`로, 쓰기는 `useMutation`의 `onError`나 `try/catch`로 받습니다
- **응답 봉투**: 백엔드가 `{ status, message, data }`로 감싸 주는 것을 `unwrap()`이 벗겨,
  서비스 함수는 페이로드를 그대로 반환합니다

```ts
// src/services/champion.ts
export const getChampions = async (): Promise<ChampionItem[]> => {
  return unwrap(api.get<ChampionListResponse>("/api/champions"));
};
```

## 라우트

| 경로 | 설명 |
|---|---|
| `/` | 검색 및 서비스 안내 |
| `/summoners/[riotName]` | 동명이인 목록 |
| `/summoners/[riotName]/[riotTag]` | 소환사 상세 (종합·챔피언·상대전적·대회) |
| `/champion`, `/user` | 클랜 랭킹 |
| `/replay` | 리플레이 업로드 |
| `/competitions` | 대회 목록·상세·신청·팀 편성 |
| `/recruits` | 게임모집 목록·상세·만들기·수정 |
| `/clan/*` | 클랜 관리 (업로드 권한·클랜원·부계정·정기 내전) |
| `/about`, `/guide`, `/faq` | 서비스 소개, 이용 가이드, FAQ |
| `/board` | 게시판 (개발 일지·FAQ·사용방법·기타). `/board/admin`은 adminNormal 이상의 글 관리 |
| `/donation` | 후원 접수(정보 입력 → 송금 → 승인 대기)와 월별 랭킹·최근 후원. 진입점은 메인 검색창 아래 버튼과 푸터 |
| `/me` | 마이페이지 (연동한 롤 계정·포지션 변경·선택한 클랜의 부계정). 진입점은 디스코드 버튼 메뉴 |
| `/me/riot-link` | 라이엇 계정 연동 (계정 찾기 → 포지션 → 아이콘 인증). 마이페이지·전적 솔로랭크 패널에서 들어온다 |

