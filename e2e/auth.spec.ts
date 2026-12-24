import { expect, MOCK_GUILD, MOCK_USER, path, test } from "./fixtures";

test.describe("로그인한 클랜원", () => {
  test.use({ auth: "member" });

  test("홈에서 소개 화면 대신 소환사 검색을 보여 준다", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByPlaceholder("플레이어 이름#KR1")).toBeVisible();
    await expect(page.getByRole("button", { name: MOCK_USER.global_name })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(0);
  });

  test("일반 클랜원의 계정 메뉴에는 클랜 관리가 없다", async ({ page }) => {
    // 클랜 상세는 역할을 받은 뒤에 요청한다. 그 전에는 매니저여도 클랜 관리가 없다
    const guildLoaded = page.waitForResponse((res) =>
      path(`/api/guilds/${MOCK_GUILD.id}`)(new URL(res.url()))
    );
    await page.goto("/");
    await guildLoaded;
    await page.getByRole("button", { name: MOCK_USER.global_name }).hover();

    await expect(page.getByRole("menuitem", { name: "로그아웃" })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "클랜 관리" })).toHaveCount(0);
  });

  test.describe("매니저", () => {
    test.use({ guildRole: "guildManager" });

    test("계정 메뉴에 클랜 관리가 보인다", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: MOCK_USER.global_name }).hover();

      await expect(page.getByRole("menuitem", { name: "클랜 관리" })).toBeVisible();
    });
  });
});

test.describe("가입된 길드가 없는 사용자", () => {
  test.use({ auth: "noGuild" });

  test("봇 초대 안내 모달을 띄운다", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: "서비스에 등록된 길드를 찾을 수 없습니다" })
    ).toBeVisible();
  });
});
