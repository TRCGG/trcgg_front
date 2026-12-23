import type { Page } from "@playwright/test";
import type { RecruitDetail, RecruitListItem } from "@/data/types/recruit";
import { makeDetail, makeEntry, makeListItem, makeTeam } from "@/testUtils/recruit";
import { envelope, expect, MOCK_GUILD, MOCK_GUILD_KEY, MOCK_USER, path, test } from "./fixtures";

const HOUR_MS = 60 * 60 * 1000;
const startDate = new Date(Date.now() + 5 * HOUR_MS).toISOString();
const closeDate = new Date(Date.now() + 11 * HOUR_MS).toISOString();

const LANE = { id: 1, title: "포지션 내전", startDate, closeDate };
const OPEN = [
  makeListItem(LANE),
  makeListItem({ ...LANE, id: 2, title: "저녁 자랭", recruitType: "FLEX", capacity: 5 }),
  makeListItem({ ...LANE, id: 3, title: "골드 내전", applyBlock: "recruit-tier-not-eligible" }),
];
const CLOSED = [
  makeListItem({ ...LANE, id: 4, title: "끝난 내전", isClosed: true, status: "ENDED" }),
  makeListItem({
    ...LANE,
    id: 5,
    title: "끝난 자랭",
    recruitType: "FLEX",
    isClosed: true,
    status: "ENDED",
  }),
];

const base = `/api/recruits/${MOCK_GUILD_KEY}`;

const mockRecruits = async (page: Page, open: RecruitListItem[] = OPEN) => {
  await page.route(path(base), (route) => {
    const isClosed = new URL(route.request().url()).searchParams.get("status") === "closed";
    return route.fulfill({ json: envelope(isClosed ? CLOSED : open) });
  });
};

const mockDetail = async (page: Page, detail: RecruitDetail) => {
  await page.route(path(`${base}/${detail.id}`), (route) =>
    route.fulfill({ json: envelope(detail) })
  );
  await page.route(path(`${base}/${detail.id}/logs`), (route) =>
    route.fulfill({ json: envelope([]) })
  );
};

const row = (page: Page, title: string) => page.getByRole("link", { name: title, exact: true });

test.use({ auth: "member" });

test.describe("모집 목록 필터", () => {
  test.beforeEach(async ({ page }) => {
    await mockRecruits(page);
  });

  test("필터가 주소에 남아 새로고침해도 유지된다", async ({ page }) => {
    await page.goto("/recruits");
    await expect(row(page, "포지션 내전")).toBeVisible();

    await page.getByRole("tab", { name: "종료" }).click();
    await page.getByRole("button", { name: "자랭", exact: true }).click();
    await expect(page).toHaveURL("/recruits?tab=closed&type=FLEX");

    await page.reload();

    await expect(row(page, "끝난 자랭")).toBeVisible();
    await expect(row(page, "끝난 내전")).toHaveCount(0);
    await expect(page.getByRole("tab", { name: "종료" })).toHaveAttribute("aria-selected", "true");
  });

  test("신청 가능한 것만 보는 주소로 바로 열 수 있다", async ({ page }) => {
    await page.goto("/recruits?applicable=1");

    await expect(row(page, "포지션 내전")).toBeVisible();
    await expect(row(page, "골드 내전")).toHaveCount(0);

    // 체크 상태가 주소에서 나와 한 박자 늦게 바뀐다. uncheck()는 바로 확인해 가끔 실패한다
    await page.getByLabel("신청 가능한 것만 보기").click();
    await expect(row(page, "골드 내전")).toBeVisible();
    await expect(page).toHaveURL("/recruits");
  });

  test("상세에 다녀와도 보던 필터로 돌아온다", async ({ page }) => {
    await mockDetail(page, makeDetail({ ...LANE, id: 2, title: "저녁 자랭", recruitType: "FLEX" }));
    await page.goto("/about");
    await page.goto("/recruits");
    await page.getByRole("button", { name: "자랭", exact: true }).click();
    await expect(page).toHaveURL("/recruits?type=FLEX");

    await row(page, "저녁 자랭").click();
    await expect(page.getByRole("heading", { level: 1, name: "저녁 자랭" })).toBeVisible();
    await expect(page).toHaveTitle("저녁 자랭 - GMOK");
    await page.goBack();
    await expect(page).toHaveURL("/recruits?type=FLEX");
    await expect(row(page, "포지션 내전")).toHaveCount(0);

    await row(page, "저녁 자랭").click();
    await page
      .getByRole("navigation", { name: "현재 위치" })
      .getByRole("link", { name: "게임모집" })
      .click();
    await expect(page).toHaveURL("/recruits?type=FLEX");
  });

  test("필터를 바꿔도 방문 기록이 쌓이지 않는다", async ({ page }) => {
    await page.goto("/about");
    await page.goto("/recruits");
    await page.getByRole("button", { name: "자랭", exact: true }).click();
    await page.getByRole("tab", { name: "종료" }).click();
    await expect(page).toHaveURL("/recruits?tab=closed&type=FLEX");

    await page.goBack();

    await expect(page).toHaveURL("/about");
  });
});

test.describe("모집 상세", () => {
  const detail = makeDetail(LANE);

  test("고른 라인에 신청하면 신청 완료로 바뀐다", async ({ page }) => {
    await mockRecruits(page);
    await mockDetail(page, detail);
    const applied = makeDetail({
      ...LANE,
      teams: [
        makeTeam(1, [
          makeEntry(9, { lane: "TOP", isMe: true, displayName: MOCK_USER.global_name }),
        ]),
      ],
      me: { ...detail.me, entry: { entryId: 9, order: 1, teamNo: 1, lane: "TOP" } },
    });
    await page.route(path(`${base}/1/entries`), (route) =>
      route.fulfill({ json: envelope(applied) })
    );
    await page.goto("/recruits/1");

    await page.getByRole("button", { name: "탑 신청", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "참가 신청" });
    const request = page.waitForRequest((req) => req.method() === "POST");
    await dialog.getByRole("button", { name: "신청", exact: true }).click();

    expect((await request).postDataJSON()).toEqual({ lane: "TOP" });
    await expect(page.getByText("참가 신청 완료")).toBeVisible();
    await expect(dialog).toHaveCount(0);
  });

  test("그사이 자리가 차면 이유를 알리고 신청 전으로 남는다", async ({ page }) => {
    await mockRecruits(page);
    await mockDetail(page, detail);
    await page.route(path(`${base}/1/entries`), (route) =>
      route.fulfill({
        status: 409,
        json: { type: "recruit-lane-full", title: "Conflict", status: 409, detail: "" },
      })
    );
    await page.goto("/recruits/1");

    await page.getByRole("button", { name: "탑 신청", exact: true }).click();
    await page
      .getByRole("dialog", { name: "참가 신청" })
      .getByRole("button", { name: "신청", exact: true })
      .click();

    await expect(page.getByText("그 라인은 자리가 다 찼어요.")).toBeVisible();
    await expect(page.getByText("참가 신청 완료")).toHaveCount(0);
  });

  test("다른 클랜의 공유 링크로 열면 그 클랜의 모집을 보여 준다", async ({ page }) => {
    const other = {
      ...MOCK_GUILD,
      id: "200000000000000002",
      name: "다른 클랜",
      role: "userNormal",
    };
    await page.route(path("/api/auth/gmokGuilds"), (route) =>
      route.fulfill({ json: envelope([{ ...MOCK_GUILD, role: "userNormal" }, other]) })
    );
    await page.route(path(`/api/recruits/${btoa(other.id)}/1`), (route) =>
      route.fulfill({ json: envelope({ ...detail, title: "다른 클랜 내전" }) })
    );

    await page.goto(`/recruits/1?guild=${encodeURIComponent(btoa(other.id))}`);

    await expect(page.getByRole("heading", { level: 1, name: "다른 클랜 내전" })).toBeVisible();
  });

  test("번호가 아닌 주소는 잘못된 주소라고 알린다", async ({ page }) => {
    await page.goto("/recruits/abc");
    await expect(page.getByText("잘못된 모집 주소입니다")).toBeVisible();
  });
});
