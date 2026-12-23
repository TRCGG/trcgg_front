import { envelope, expect, path, test } from "./fixtures";

const SITE_OVERVIEW = {
  clanCount: 12,
  matchCount: 3456,
  playerCount: 789,
  recentMatchCount: 321,
  matchCountByType: { normal: 3000, competition: 456 },
};

// LIVE 통계의 숫자가 0부터 올라가는 애니메이션을 건너뛰어 최종값을 바로 확인한다
test.use({ reducedMotion: "reduce" });

test.describe("랜딩 (비로그인)", () => {
  test("서비스 소개와 LIVE 통계를 보여 준다", async ({ page }) => {
    await page.route(path("/api/statistics/overview"), (route) =>
      route.fulfill({ json: envelope(SITE_OVERVIEW) })
    );

    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const liveTag = page.getByTitle("최근 30일 321경기 · 매일 낮 12시 갱신");
    await expect(liveTag).toBeVisible();
    await expect(liveTag.getByText("12", { exact: true })).toBeVisible();
    await expect(liveTag.getByText("3,456", { exact: true })).toBeVisible();
    await expect(liveTag.getByText("789", { exact: true })).toBeVisible();
  });

  test("통계 API가 실패하면 LIVE 통계만 빼고 화면은 그대로 보여 준다", async ({ page }) => {
    let requestCount = 0;
    await page.route(path("/api/statistics/overview"), (route) => {
      requestCount += 1;
      return route.fulfill({ status: 500, json: { title: "Internal Server Error", status: 500 } });
    });

    await page.goto("/");
    // 5xx는 두 번 더 시도한다. 그동안은 불러오는 중이라 LIVE가 원래 없다
    await expect.poll(() => requestCount, { timeout: 15_000 }).toBe(3);

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("LIVE", { exact: true })).toHaveCount(0);
  });
});
