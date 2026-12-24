import type { Page } from "@playwright/test";
import type { CompetitionDetail } from "@/data/types/competition";
import { envelope, expect, MOCK_GUILD, MOCK_GUILD_KEY, path, test } from "./fixtures";

const LONG_NAME = "W".repeat(64);

const COMPETITION: CompetitionDetail = {
  id: 1,
  guildId: MOCK_GUILD.id,
  name: LONG_NAME,
  season: "2026",
  status: "RECRUITING",
  approvalRequired: true,
  createDate: "2026-12-01T00:00:00.000Z",
  closeDate: null,
  scrimCount: 0,
  preliminaryCount: 0,
  mainCount: 0,
  applicationCount: 0,
  pendingCount: 0,
  teamCount: 0,
  participantCount: 0,
  matches: [],
};

const overflowOf = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe("좁은 화면", () => {
  test.use({ auth: "member", guildRole: "guildManager", viewport: { width: 320, height: 640 } });

  ["/competitions", "/competitions/1", "/competitions/1/apply", "/competitions/1/roster"].forEach(
    (url) => {
      test(`긴 대회 이름이 ${url} 화면을 밀지 않는다`, async ({ page }) => {
        const base = `/api/competitions/${MOCK_GUILD_KEY}`;
        await page.route(path(base), (route) => route.fulfill({ json: envelope([COMPETITION]) }));
        await page.route(path(`${base}/1`), (route) =>
          route.fulfill({ json: envelope(COMPETITION) })
        );
        await page.route(/\/1\/(teams|applications|standings)$/, (route) =>
          route.fulfill({ json: envelope([]) })
        );
        await page.goto(url);
        await expect(page.getByText(LONG_NAME).first()).toBeVisible();
        expect(await overflowOf(page)).toBe(0);
      });
    }
  );
});

test.describe("주소로 들어온 값", () => {
  test.use({ auth: "member" });

  ["-1", "1.5", "1e3", "abc"].forEach((id) => {
    test(`대회 번호가 ${id}이면 잘못된 주소라고 알린다`, async ({ page }) => {
      await page.goto(`/competitions/${id}`);
      await expect(page.getByText("잘못된 대회 주소입니다")).toBeVisible();
    });
  });

  test("이름에 ?·/·%가 있어도 그 이름으로 조회한다", async ({ page }) => {
    const requested: string[] = [];
    await page.route(/\/api\/matches\//, (route) => {
      requested.push(new URL(route.request().url()).pathname);
      return route.fulfill({ status: 404, json: { title: "Not Found", status: 404 } });
    });
    await page.goto(`/summoners/${encodeURIComponent("a?b%c")}/KR1`);
    await expect
      .poll(() => requested)
      .toContain(`/api/matches/${MOCK_GUILD_KEY}/a%3Fb%25c/dashboard`);
  });
});

test.describe("모집 만들기", () => {
  test.use({ auth: "member" });

  test("올리기를 거의 동시에 두 번 눌러도 한 번만 보낸다", async ({ page }) => {
    let posts = 0;
    await page.route(path(`/api/recruits/${MOCK_GUILD_KEY}`), async (route) => {
      if (route.request().method() !== "POST") return route.fulfill({ json: envelope([]) });
      posts += 1;
      await new Promise((resolve) => {
        setTimeout(resolve, 300);
      });
      return route.fulfill({ status: 500, json: { title: "Server Error", status: 500 } });
    });
    await page.goto("/recruits/new");
    await page.getByRole("textbox", { name: "제목" }).fill("저녁 내전 같이 해요");
    const submit = page.getByRole("button", { name: "모집 올리기" });
    await submit.evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
    });
    await expect(page.getByText("문제가 생겼어요")).toBeVisible();
    expect(posts).toBe(1);

    await submit.click();
    await expect.poll(() => posts).toBe(2);
  });
});

test("후원 금액에 숫자가 아닌 글자가 섞이면 바꾸지 않고 알린다", async ({ page }) => {
  await page.goto("/donation");
  await page.getByRole("button", { name: "직접 입력" }).click();
  const amount = page.getByRole("textbox", { name: /금액/ });
  await amount.fill("1.5");
  await expect(amount).toHaveValue("1.5");
  await expect(page.getByText("금액은 숫자로만 입력해 주세요.")).toBeVisible();
  await amount.fill("5000");
  await expect(amount).toHaveValue("5,000");
  await expect(page.getByText("금액은 숫자로만 입력해 주세요.")).toHaveCount(0);
});
