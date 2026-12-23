import type { Page } from "@playwright/test";
import type { MatchDashboardData, MultiplePlayerInfo } from "@/data/types/record";
import type { PlayerInfo } from "@/data/types/user";
import { envelope, expect, MOCK_GUILD, MOCK_GUILD_KEY, path, test } from "./fixtures";

const NAME = "구름";
const KR1: MultiplePlayerInfo = { playerCode: "PLR_000001", riotName: NAME, riotNameTag: "KR1" };
const KR2: MultiplePlayerInfo = { playerCode: "PLR_000002", riotName: NAME, riotNameTag: "KR2" };

const toPlayerInfo = (player: MultiplePlayerInfo): PlayerInfo => ({
  ...player,
  isMain: true,
  guildId: MOCK_GUILD.id,
  createDate: "2026-01-01T00:00:00.000Z",
  updateDate: "2026-01-01T00:00:00.000Z",
  isDeleted: false,
});

const dashboardOf = (player: MultiplePlayerInfo): MatchDashboardData => {
  const stats = { totalCount: 20, win: 12, lose: 8, winRate: "60.00", kda: "3.50" };
  return {
    member: toPlayerInfo(player),
    summary: stats,
    lines: [{ position: "MID", ...stats }],
    mostPicks: [{ champName: "아리", champNameEng: "Ahri", ...stats }],
    synergy: [],
    rank: null,
  };
};

const notFound = { status: "error", message: "guild member not found", data: null };

/**
 * 클랜에 이름이 NAME인 소환사 members가 있다고 가정한 API를 등록한다.
 * 대시보드는 백엔드처럼 0명이면 404, 1명이면 그 소환사의 대시보드, 여러 명이면 목록을 돌려준다.
 */
const mockSummonerApis = async (page: Page, members: MultiplePlayerInfo[]) => {
  const matching = (url: URL) => {
    const tag = url.searchParams.get("riotNameTag");
    return members.filter((p) => !tag || p.riotNameTag === tag);
  };

  // 검색창 자동완성. 태그를 함께 입력하면 riotNameTag 쿼리로 좁혀 온다
  await page.route(path(`/api/guildMember/${MOCK_GUILD_KEY}/${NAME}`), (route) => {
    const users = matching(new URL(route.request().url())).map(toPlayerInfo);
    return route.fulfill({ json: envelope(users) });
  });

  await page.route(path(`/api/matches/${MOCK_GUILD_KEY}/${NAME}/dashboard`), (route) => {
    const found = matching(new URL(route.request().url()));
    if (found.length === 0) return route.fulfill({ status: 404, json: notFound });
    return route.fulfill({ json: envelope(found.length === 1 ? dashboardOf(found[0]) : found) });
  });

  await page.route(path(`/api/matches/${MOCK_GUILD_KEY}/${NAME}/games`), (route) =>
    route.fulfill({ json: envelope([]) })
  );

  await page.route(path(`/api/matches/${MOCK_GUILD_KEY}/${NAME}/most-picks`), (route) => {
    const { mostPicks, lines } = dashboardOf(KR1);
    return route.fulfill({ json: envelope({ mostPicks, lines }) });
  });
};

/** URL의 경로를 디코딩해 비교한다. toHaveURL은 인코딩된 URL(%EA%B5%AC...)을 받는다 */
const pathIs = (pathname: string) => (url: URL) => decodeURIComponent(url.pathname) === pathname;

const search = async (page: Page, term: string) => {
  const input = page.getByPlaceholder("플레이어 이름#KR1");
  await input.fill(term);
  await input.press("Enter");
};

test.use({ auth: "member" });

test.describe("소환사 검색", () => {
  test("이름#태그로 검색하면 자동완성에 그 소환사만 나오고, 누르면 상세로 간다", async ({
    page,
  }) => {
    await mockSummonerApis(page, [KR1, KR2]);
    await page.goto("/");

    await page.getByPlaceholder("플레이어 이름#KR1").fill(`${NAME}#KR1`);

    // 옆에 있는 즐겨찾기 버튼의 이름에도 소환사 이름이 들어 있어 exact로 고른다
    const suggestion = page.getByRole("button", { name: `${NAME} #KR1`, exact: true });
    await expect(suggestion).toBeVisible();
    await expect(page.getByRole("button", { name: `${NAME} #KR2`, exact: true })).toHaveCount(0);

    await suggestion.click();

    await expect(page).toHaveURL(pathIs(`/summoners/${NAME}/KR1`));
    await expect(page.getByText("포지션 승률")).toBeVisible();
  });

  test("이름#태그를 입력하고 엔터를 누르면, 같은 이름이 여럿이어도 그 소환사 상세로 간다", async ({
    page,
  }) => {
    await mockSummonerApis(page, [KR1, KR2]);
    await page.goto("/");

    await search(page, `${NAME}#KR1`);

    await expect(page).toHaveURL(pathIs(`/summoners/${NAME}/KR1`));
    await expect(page.getByText("포지션 승률")).toBeVisible();
  });

  test("이름#태그와 일치하는 소환사가 없으면, 같은 이름이 있어도 그 소환사로 넘어가지 않고 결과 없음을 보여 준다", async ({
    page,
  }) => {
    await mockSummonerApis(page, [KR2]);
    await page.goto("/");

    await search(page, `${NAME}#KR9`);

    await expect(page.getByText("검색 결과가 없습니다")).toBeVisible();
    await expect(page).toHaveURL(pathIs(`/summoners/${NAME}/KR9`));
  });

  test("이름만 넣고 엔터를 누르면 같은 이름의 소환사 목록을 보여 준다", async ({ page }) => {
    await mockSummonerApis(page, [KR1, KR2]);
    await page.goto("/");

    await search(page, NAME);

    await expect(page).toHaveURL(pathIs(`/summoners/${NAME}`));
    await expect(
      page.getByText(`해당 클랜 내 "${NAME}" 유저에 대한 검색 결과입니다.`)
    ).toBeVisible();

    await page.getByRole("link", { name: `${NAME}#KR2` }).click();

    await expect(page).toHaveURL(pathIs(`/summoners/${NAME}/KR2`));
    await expect(page.getByText("#KR2", { exact: true })).toBeVisible();
  });

  test("이름만 검색했는데 같은 이름이 한 명뿐이면 목록 없이 바로 상세로 간다", async ({ page }) => {
    await mockSummonerApis(page, [KR1]);

    await page.goto(`/summoners/${NAME}`);

    await expect(page).toHaveURL(pathIs(`/summoners/${NAME}/KR1`));
    await expect(page.getByText("포지션 승률")).toBeVisible();
  });

  test("클랜에 없는 이름이면 결과 없음을 보여 준다", async ({ page }) => {
    await mockSummonerApis(page, []);

    await page.goto(`/summoners/${NAME}`);

    await expect(page.getByText("검색 결과가 없습니다")).toBeVisible();
  });
});

test.describe("소환사 상세 탭", () => {
  test.beforeEach(async ({ page }) => {
    await mockSummonerApis(page, [KR1, KR2]);
  });

  test("챔피언 탭으로 바꾸면 URL에 탭이 남아 새로고침해도 유지된다", async ({ page }) => {
    await page.goto(`/summoners/${NAME}/KR1`);
    await expect(page.getByText("포지션 승률")).toBeVisible();

    await page.getByRole("tab", { name: "챔피언", exact: true }).click();

    await expect(page).toHaveURL(/[?&]tab=champion/);
    await expect(page.getByText("챔피언 전적", { exact: true })).toBeVisible();
    await expect(page.getByText("아리")).toBeVisible();
    await expect(page.getByText("포지션 승률")).toHaveCount(0);

    await page.reload();

    await expect(page.getByText("챔피언 전적", { exact: true })).toBeVisible();
  });

  test("잘못된 tab 값이면 종합 탭을 보여 준다", async ({ page }) => {
    await page.goto(`/summoners/${NAME}/KR1?tab=nope`);

    await expect(page.getByText("포지션 승률")).toBeVisible();
  });
});

test.describe("소환사 주소", () => {
  const FAKER: MultiplePlayerInfo = {
    playerCode: "PLR_000003",
    riotName: "Hide on bush",
    riotNameTag: "KR1",
  };

  test("대소문자가 다른 주소로 열면 실제 롤 아이디 주소로 바꾸고, 탭과 뒤로 가기는 그대로다", async ({
    page,
  }) => {
    await page.route(path(`/api/matches/${MOCK_GUILD_KEY}/hide on bush/dashboard`), (route) =>
      route.fulfill({ json: envelope(dashboardOf(FAKER)) })
    );
    await page.goto("/about");
    await page.goto("/summoners/hide%20on%20bush/kr1?tab=champion");

    await expect(page).toHaveURL(pathIs("/summoners/Hide on bush/KR1"));
    await expect(page).toHaveURL(/[?&]tab=champion/);
    await expect(page).toHaveTitle("Hide on bush#KR1 - GMOK");
    await expect(page.getByText("챔피언 전적", { exact: true })).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(pathIs("/about"));
  });

  test("탭을 바꾼 뒤 뒤로·앞으로 가면 탭도 따라간다", async ({ page }) => {
    await mockSummonerApis(page, [KR1]);
    await page.goto(`/summoners/${NAME}/KR1`);
    await page.getByRole("tab", { name: "챔피언", exact: true }).click();
    await expect(page.getByText("챔피언 전적", { exact: true })).toBeVisible();

    await page.goBack();
    await expect(page.getByText("포지션 승률")).toBeVisible();
    await expect(page).toHaveURL(pathIs(`/summoners/${NAME}/KR1`));

    await page.goForward();
    await expect(page.getByText("챔피언 전적", { exact: true })).toBeVisible();
  });

  test("찾지 못한 소환사만 검색엔진 색인에서 뺀다", async ({ page }) => {
    await mockSummonerApis(page, [KR1]);
    const robots = page.locator('meta[name="robots"]');

    await page.goto(`/summoners/${NAME}/KR1`);
    await expect(page.getByText("포지션 승률")).toBeVisible();
    await expect(robots).toHaveCount(0);

    await page.goto(`/summoners/${NAME}/KR9`);
    await expect(page.getByText("검색 결과가 없습니다")).toBeVisible();
    await expect(robots).toHaveAttribute("content", "noindex");
  });
});
