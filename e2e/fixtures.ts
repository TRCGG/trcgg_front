import { test as base, type Page } from "@playwright/test";
import type { GuildInfo, UserInfo } from "@/data/types/auth";
import type { GuildDetail, Role } from "@/data/types/guildMember";

export { expect } from "@playwright/test";

export const envelope = (data: unknown) => ({ status: "success", message: "", data });

/**
 * 경로가 정확히 일치하는 요청만 고른다. 쿼리스트링(?limit=100 등)은 보지 않는다.
 * 한글 소환사 이름은 URL에서 %EA%B5%AC처럼 인코딩돼 오므로 디코딩해서 비교한다.
 */
export const path = (pathname: string) => (url: URL) =>
  decodeURIComponent(url.pathname) === pathname;

export const MOCK_USER: UserInfo = {
  id: "100000000000000001",
  username: "e2e_user",
  global_name: "E2E 유저",
  avatar: "",
};

export const MOCK_GUILD: GuildInfo = {
  id: "200000000000000001",
  name: "E2E 클랜",
  icon: "",
  banner: null,
};

/** 앱은 길드 id를 Base64로 인코딩해 대부분의 API 경로에 넣는다 */
export const MOCK_GUILD_KEY = btoa(MOCK_GUILD.id);

const MOCK_GUILD_DETAIL: GuildDetail = {
  id: MOCK_GUILD.id,
  name: MOCK_GUILD.name,
  languageCode: "ko",
  allowAllUploads: false,
  createDate: "2026-01-01T00:00:00.000Z",
  updateDate: "2026-01-01T00:00:00.000Z",
  isDeleted: false,
};

const unauthorized = {
  type: "about:blank",
  title: "Unauthorized",
  status: 401,
  detail: "로그인이 필요합니다.",
};

/**
 * - guest: 비로그인
 * - member: 로그인했고 MOCK_GUILD에 가입돼 있다
 * - noGuild: 로그인했지만 가입된 길드가 없다
 */
export type AuthState = "guest" | "member" | "noGuild";

type Options = {
  auth: AuthState;
  /** auth가 member일 때 MOCK_GUILD에서의 역할 */
  guildRole: Role;
};

const mockAuthApis = async (page: Page, auth: AuthState, guildRole: Role) => {
  if (auth === "guest") {
    await page.route(path("/api/auth/me"), (route) =>
      route.fulfill({ status: 401, json: unauthorized })
    );
    await page.route(path("/api/auth/gmokGuilds"), (route) =>
      route.fulfill({ status: 401, json: unauthorized })
    );
    return;
  }

  const myGuilds = auth === "member" ? [{ ...MOCK_GUILD, role: guildRole }] : [];
  await page.route(path("/api/auth/me"), (route) =>
    route.fulfill({ json: envelope({ user: MOCK_USER }) })
  );
  await page.route(path("/api/auth/gmokGuilds"), (route) =>
    route.fulfill({ json: envelope(myGuilds) })
  );
  // getGuildById는 Base64가 아닌 원본 id를 경로에 쓴다
  await page.route(path(`/api/guilds/${MOCK_GUILD.id}`), (route) =>
    route.fulfill({ json: envelope(MOCK_GUILD_DETAIL) })
  );
};

export const test = base.extend<Options & { mockApi: void }>({
  auth: ["guest", { option: true }],
  guildRole: ["userNormal", { option: true }],

  // auto: 테스트가 mockApi를 인자로 받지 않아도 매 테스트 전에 실행된다
  mockApi: [
    async ({ page, auth, guildRole }, use) => {
      // 가장 먼저 등록해 우선순위가 가장 낮다. mock을 빠뜨린 요청이 실제 서버로 가지 않게 막는다.
      await page.route("**/api/**", (route) =>
        route.fulfill({
          status: 404,
          json: {
            title: "Not Found",
            status: 404,
            detail: `E2E mock 없음: ${route.request().url()}`,
          },
        })
      );
      // 챔피언 데이터·이미지(라이엇 CDN)는 받지 않는다. /_next/image?url=...ddragon... 경유 요청도 함께 걸린다
      await page.route(/ddragon\.leagueoflegends\.com/, (route) => route.abort());
      await page.route(path("/api/guilds"), (route) => route.fulfill({ json: envelope([]) }));
      await mockAuthApis(page, auth, guildRole);
      await use();
    },
    { auto: true },
  ],
});
