import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: BASE_URL,
    locale: "ko-KR",
    timezoneId: "Asia/Seoul",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // next dev는 테스트가 여러 페이지를 동시에 열면 컴파일 중인 파일을 내줘 화면이 멈출 때가 있다
    // 동적 주소는 public/_redirects로 이어지므로 배포와 같은 Cloudflare 서버로 띄운다
    command: `npm run build:static && npx wrangler pages dev out --port ${PORT} --compatibility-date 2026-12-01`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      WRANGLER_SEND_METRICS: "false",
      NEXT_PUBLIC_API_BASE_URL: BASE_URL,
      // .env.local의 dev-api 프록시로 새지 않게 닿지 않는 주소로 덮는다. 빈 문자열은 Next가 .env 값으로 다시 채운다
      API_PROXY_TARGET: "http://127.0.0.1:9",
    },
  },
});
