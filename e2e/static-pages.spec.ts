import { expect, test } from "./fixtures";

test.describe("정적 페이지", () => {
  test("서비스 소개 페이지가 열린다", async ({ page }) => {
    await page.goto("/about");

    await expect(page).toHaveTitle("서비스 소개 - GMOK");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("이용약관 본문이 마크다운으로 렌더된다", async ({ page }) => {
    await page.goto("/terms");

    await expect(page).toHaveTitle("이용약관 - GMOK");
    await expect(
      page.getByRole("heading", { level: 1, name: "GMOK 이용약관 / Terms of Service" })
    ).toBeVisible();
  });

  test("없는 주소는 404 안내와 이동 링크를 보여 준다", async ({ page }) => {
    const response = await page.goto("/no-such-page");

    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "페이지를 찾을 수 없어요" })).toBeVisible();
    await expect(page.getByRole("link", { name: "홈으로" })).toHaveAttribute("href", "/");
  });
});
