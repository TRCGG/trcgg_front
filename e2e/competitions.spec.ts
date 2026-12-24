import type { Page } from "@playwright/test";
import type { CompetitionApplicationItem, CompetitionDetail } from "@/data/types/competition";
import type { MyProfile, RiotLinkView } from "@/data/types/me";
import { envelope, expect, MOCK_GUILD, MOCK_GUILD_KEY, MOCK_USER, path, test } from "./fixtures";

const COMPETITION: CompetitionDetail = {
  id: 1,
  guildId: MOCK_GUILD.id,
  name: "겨울 대회",
  season: "2026",
  status: "RECRUITING",
  approvalRequired: true,
  createDate: "2026-12-01T00:00:00.000Z",
  closeDate: null,
  scrimCount: 0,
  preliminaryCount: 0,
  mainCount: 0,
  applicationCount: 3,
  pendingCount: 0,
  teamCount: 0,
  participantCount: 0,
  matches: [],
};

const LINK: RiotLinkView = {
  riotName: "구름",
  riotTag: "KR1",
  mainPosition: "TOP",
  subPositions: ["MID"],
  verifiedDate: "2026-12-01T00:00:00.000Z",
  profileIconId: null,
  playerCode: "PLR_000001",
};

const APPLICATION: CompetitionApplicationItem = {
  id: 10,
  competitionId: 1,
  playerCode: "PLR_000001",
  appliedByMemberId: MOCK_USER.id,
  mainPosition: "ADC",
  subPositions: [],
  availableTime: "주말",
  captainAvailable: false,
  practiceLevel: "RARE",
  comment: "잘 부탁드려요",
  status: "PENDING",
  decidedByMemberId: null,
  decidedDate: null,
  createDate: "2026-12-02T00:00:00.000Z",
  updateDate: "2026-12-02T00:00:00.000Z",
  riotName: "구름",
  riotNameTag: "KR1",
  appliedByDisplayName: MOCK_USER.global_name,
  champions: [],
};

const base = `/api/competitions/${MOCK_GUILD_KEY}`;
const mine = path(`${base}/1/applications/me`);

interface Setup {
  competition?: Partial<CompetitionDetail>;
  application?: CompetitionApplicationItem | null;
  riotLink?: RiotLinkView | null;
}

const setup = async (
  page: Page,
  { competition, application = null, riotLink = LINK }: Setup = {}
) => {
  const detail = { ...COMPETITION, ...competition };
  const profile: MyProfile = { joinDate: null, riotLink, subAccounts: [], pendingRiotLink: null };
  await page.route(path(base), (route) => route.fulfill({ json: envelope([detail]) }));
  await page.route(path(`${base}/1`), (route) => route.fulfill({ json: envelope(detail) }));
  await page.route(path("/api/champions"), (route) => route.fulfill({ json: envelope([]) }));
  await page.route(path("/api/me/profile"), (route) => route.fulfill({ json: envelope(profile) }));
  // 신청 이력이 없으면 서버는 null이 아니라 404를 준다
  await page.route(mine, (route) =>
    application
      ? route.fulfill({ json: envelope(application) })
      : route.fulfill({
          status: 404,
          json: { type: "application-not-found", title: "Not Found", status: 404, detail: "" },
        })
  );
};

test.use({ auth: "member" });

test("목록에서 첫 신청을 하면 연동 계정으로 채워 보내고 목록으로 돌아온다", async ({ page }) => {
  await setup(page);
  await page.route(path(`${base}/1/applications`), (route) =>
    route.fulfill({ json: envelope(APPLICATION) })
  );
  await page.goto("/competitions");
  await page.getByRole("button", { name: "참가 신청", exact: true }).click();
  await expect(page).toHaveURL("/competitions/1/apply");
  await expect(page.getByText("구름#KR1")).toBeVisible();

  const submit = page.getByRole("button", { name: "참가 신청", exact: true });
  await expect(submit).toBeDisabled();
  await page.getByRole("button", { name: "가능", exact: true }).click();
  await page.getByRole("button", { name: "적당히", exact: true }).click();
  const request = page.waitForRequest((req) => req.method() === "POST");
  await submit.click();

  expect((await request).postDataJSON()).toEqual({
    playerCode: "PLR_000001",
    mainPosition: "TOP",
    subPositions: ["MID"],
    champions: [],
    availableTime: null,
    captainAvailable: true,
    practiceLevel: "MODERATE",
    comment: null,
  });
  await expect(page).toHaveURL("/competitions");
});

test("낸 신청서를 불러와 고치면 바뀐 내용을 저장한다", async ({ page }) => {
  await setup(page, { application: APPLICATION });
  await page.goto("/competitions/1/apply");

  const comment = page.getByPlaceholder("현황판과 팀 편성 화면에 함께 표시됩니다 (최대 100자)");
  await expect(comment).toHaveValue("잘 부탁드려요");
  await comment.fill("우승합니다");
  await page.getByRole("button", { name: "정글", exact: true }).first().click();
  const request = page.waitForRequest((req) => req.method() === "PATCH");
  await page.getByRole("button", { name: "신청서 수정 저장" }).click();

  expect((await request).postDataJSON()).toEqual({
    mainPosition: "JUG",
    subPositions: [],
    champions: [],
    availableTime: "주말",
    captainAvailable: false,
    practiceLevel: "RARE",
    comment: "우승합니다",
  });
  await expect(page).toHaveURL("/competitions");
});

test("신청이 실패하면 입력값을 남기고 이유를 알린다", async ({ page }) => {
  await setup(page, { application: APPLICATION });
  await page.route(mine, (route) =>
    route.request().method() === "PATCH"
      ? route.fulfill({ status: 500, json: { title: "Internal Server Error", status: 500 } })
      : route.fallback()
  );
  await page.goto("/competitions/1/apply");
  await page.getByPlaceholder(/현황판과 팀 편성/).fill("우승합니다");
  await page.getByRole("button", { name: "신청서 수정 저장" }).click();

  await expect(page.getByText("요청에 실패했습니다. 잠시 후 다시 시도해주세요.")).toBeVisible();
  await expect(page.getByPlaceholder(/현황판과 팀 편성/)).toHaveValue("우승합니다");
  await expect(page).toHaveURL("/competitions/1/apply");
});

test("연동하지 않았으면 신청서 대신 연동을 안내한다", async ({ page }) => {
  await setup(page, { riotLink: null });
  await page.goto("/competitions/1/apply");

  await expect(page.getByRole("link", { name: "라이엇 계정 연동하기" })).toHaveAttribute(
    "href",
    "/me/riot-link"
  );
  await expect(page.getByRole("button", { name: "참가 신청", exact: true })).toHaveCount(0);
});

test("모집이 끝난 대회에서는 낸 신청서를 읽기만 할 수 있다", async ({ page }) => {
  await setup(page, { competition: { status: "IN_PROGRESS" }, application: APPLICATION });
  await page.goto("/competitions/1/apply");

  await expect(page.getByText(/참가 신청이 마감되어/)).toBeVisible();
  await expect(page.getByPlaceholder(/현황판과 팀 편성/)).toBeDisabled();
  await expect(page.getByRole("button", { name: "신청서 수정 저장" })).toHaveCount(0);
});

test("신청 취소는 한 번 더 확인한 뒤에 보낸다", async ({ page }) => {
  await setup(page, { application: APPLICATION });
  const deletes: string[] = [];
  page.on("request", (req) => {
    if (req.method() === "DELETE") deletes.push(req.url());
  });
  await page.goto("/competitions/1/apply");

  await page.getByRole("button", { name: "신청 취소" }).click();
  const dialog = page.getByRole("dialog", { name: "신청 취소" });
  await dialog.getByRole("button", { name: "돌아가기" }).click();
  await expect(dialog).toHaveCount(0);
  expect(deletes).toHaveLength(0);

  await page.route(mine, (route) => route.fulfill({ json: envelope(null) }));
  await page.getByRole("button", { name: "신청 취소" }).click();
  await dialog.getByRole("button", { name: "신청 취소" }).click();
  await expect(page).toHaveURL("/competitions");
  expect(deletes).toHaveLength(1);
});
