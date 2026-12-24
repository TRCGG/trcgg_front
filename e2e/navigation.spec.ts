import { expect, test } from "./fixtures";

const scrollY = () => window.scrollY;

test.describe("데모에서 다른 소환사로 이동할 때", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem("gmok:demo", "1"));
  });

  test("맨 위에서 시작하고, 뒤로 가면 보던 위치로 돌아온다", async ({ page }) => {
    await page.goto("/summoners/%EA%B9%80%EB%AF%BC%EC%A4%80/KR1");
    await page.getByText("바위게사냥꾼").first().click();

    await expect(page).toHaveTitle("바위게사냥꾼#KR1 - GMOK");
    await expect.poll(() => page.evaluate(scrollY)).toBe(0);

    await page.goBack();
    await expect(page).toHaveTitle("김민준#KR1 - GMOK");
    await expect.poll(() => page.evaluate(scrollY)).toBeGreaterThan(300);
  });
});

test.describe("링크를 미리 받는 요청", () => {
  ["/recruits", "/competitions", "/board"].forEach((url) => {
    test(`${url}에서 끝없이 되풀이되지 않는다`, async ({ page }) => {
      const counts = new Map<string, number>();
      page.on("request", (request) => {
        const { pathname } = new URL(request.url());
        if (pathname.endsWith(".txt")) counts.set(pathname, (counts.get(pathname) ?? 0) + 1);
      });
      await page.goto(url);
      // 되풀이되면 1초에 수십 번씩 늘어난다
      await page.waitForTimeout(2000);

      expect(counts.size).toBeGreaterThan(0);
      expect(Math.max(...counts.values())).toBeLessThanOrEqual(2);
    });
  });
});
