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
    command: `npx next build && npx next start -p ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      NEXT_PUBLIC_API_BASE_URL: BASE_URL,
      // .env.local의 dev-api 프록시로 새지 않게 닿지 않는 주소로 덮는다. 빈 문자열은 Next가 .env 값으로 다시 채운다
      API_PROXY_TARGET: "http://127.0.0.1:9",
    },
  },
});
