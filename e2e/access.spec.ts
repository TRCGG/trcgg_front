import type { Page, Route } from "@playwright/test";
import { expect, MOCK_USER, path, test } from "./fixtures";

const CLAN_HEADING = { level: 1, name: "업로드 권한 관리" } as const;

test.describe("비로그인", () => {
  [
    ["/clan/upload", "로그인 후 이용해 주세요."],
    ["/recruits", "로그인 후 이용해 주세요"],
    ["/competitions/1/apply", "로그인 후 이용해주세요"],
    ["/board/admin", "로그인 후 이용해 주세요."],
    ["/me", "로그인하면 내 정보를 볼 수 있어요."],
  ].forEach(([url, message]) => {
    test(`${url}는 로그인을 안내한다`, async ({ page }) => {
      await page.goto(url);
      await expect(page.getByText(message, { exact: true })).toBeVisible();
    });
  });
});

test.describe("일반 클랜원", () => {
  test.use({ auth: "member" });

  test("클랜 관리와 게시판 관리에 들어갈 수 없다", async ({ page }) => {
    await page.goto("/clan/upload");
    await expect(page.getByText("클랜 매니저 이상만 이용할 수 있습니다.")).toBeVisible();
    await expect(page.getByRole("heading", CLAN_HEADING)).toHaveCount(0);

    await page.goto("/board/admin");
    await expect(page.getByText("게시판 관리 권한이 없습니다.")).toBeVisible();
  });

  test("게임모집에는 들어갈 수 있다", async ({ page }) => {
    await page.goto("/recruits");
    await expect(page.getByRole("link", { name: "모집 만들기" })).toBeVisible();
  });
});

test.describe("클랜 매니저", () => {
  test.use({ auth: "member", guildRole: "guildManager" });

  test("/clan으로 가면 업로드 권한 관리가 열린다", async ({ page }) => {
    await page.goto("/clan");
    await expect(page).toHaveURL("/clan/upload");
    await expect(page.getByRole("heading", CLAN_HEADING)).toBeVisible();
  });

  test("게시판 관리에는 들어갈 수 없다", async ({ page }) => {
    await page.goto("/board/admin");
    await expect(page.getByText("게시판 관리 권한이 없습니다.")).toBeVisible();
  });
});

test.describe("가입된 길드가 없는 사용자", () => {
  test.use({ auth: "noGuild" });

  test("게임모집에서 소속된 클랜이 없다고 알린다", async ({ page }) => {
    await page.goto("/recruits");
    await expect(page.getByText("소속된 클랜이 없습니다", { exact: true })).toBeVisible();
  });
});

test.describe("로그인한 뒤 돌아오기", () => {
  test.use({ auth: "member", guildRole: "guildManager" });

  /** 로그인 전에는 401을 주다가, 로그인 주소를 거치면 fixtures의 로그인 응답으로 넘어간다 */
  const setup = async (page: Page) => {
    const session = { active: false, loginSucceeds: true };
    const untilLogin = (route: Route) =>
      session.active
        ? route.fallback()
        : route.fulfill({ status: 401, json: { title: "Unauthorized", status: 401 } });
    await page.route(path("/api/auth/me"), untilLogin);
    await page.route(path("/api/auth/gmokGuilds"), untilLogin);
    await page.route(path("/api/auth/login"), (route) => {
      session.active = session.loginSucceeds;
      return route.fulfill({
        contentType: "text/html",
        body: "<script>location.replace('/')</script>",
      });
    });
    return session;
  };

  test("로그인을 시작한 페이지로 쿼리까지 그대로 돌아온다", async ({ page }) => {
    await setup(page);
    await page.goto("/clan/status?from=e2e");

    await page
      .getByText("로그인 후 이용해 주세요.")
      .locator("..")
      .getByRole("button", { name: "디스코드로 로그인" })
      .click();

    await expect(page).toHaveURL("/clan/status?from=e2e");
    await expect(page.getByRole("button", { name: MOCK_USER.global_name })).toBeVisible();
  });

  test("로그인을 취소했으면 나중에 로그인해도 예전 페이지로 보내지 않는다", async ({ page }) => {
    const session = await setup(page);
    session.loginSucceeds = false;
    await page.goto("/me");
    await page
      .getByText("로그인하면 내 정보를 볼 수 있어요.")
      .locator("..")
      .getByRole("button", { name: "디스코드로 로그인" })
      .click();
    await expect(page).toHaveURL("/");
    // 비로그인으로 확인되면 앱이 돌아갈 경로를 지운다
    await expect
      .poll(() => page.evaluate(() => sessionStorage.getItem("gmok:login-return")))
      .toBeNull();

    session.active = true;
    await page.reload();

    await expect(page.getByPlaceholder("플레이어 이름#KR1")).toBeVisible();
    await expect(page).toHaveURL("/");
  });
});
