import type { Page } from "@playwright/test";
import type { CompetitionDetail, CompetitionTeamWithRoster } from "@/data/types/competition";
import { envelope, expect, MOCK_GUILD, MOCK_GUILD_KEY, MOCK_USER, path, test } from "./fixtures";

const competitions = `/api/competitions/${MOCK_GUILD_KEY}`;
const NO_RECORD = { games: 0, win: 0, lose: 0 };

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
  applicationCount: 0,
  pendingCount: 0,
  teamCount: 1,
  participantCount: 0,
  matches: [],
};

const TEAM: CompetitionTeamWithRoster = {
  id: 7,
  competitionId: 1,
  name: "기존 팀",
  captainPlayerCode: null,
  isWinner: false,
  createDate: "2026-12-01T00:00:00.000Z",
  roster: [],
  records: { scrim: NO_RECORD, preliminary: NO_RECORD, main: NO_RECORD },
};

/** 처음에는 실패하다가 fixed를 켜면 data를 준다. */
const failUntilFixed = async (page: Page, pathname: string, data: unknown) => {
  const server = { fixed: false };
  await page.route(path(pathname), (route) =>
    server.fixed
      ? route.fulfill({ json: envelope(data) })
      : route.fulfill({ status: 500, json: { title: "Server Error", status: 500 } })
  );
  return server;
};

/** 5xx는 두 번 더 시도한 뒤에 실패로 보여 준다. */
const RETRIED = { timeout: 15_000 };

test.describe("로스터 편성", () => {
  test.use({ auth: "member", guildRole: "guildManager" });

  test.beforeEach(async ({ page }) => {
    await page.route(path(`${competitions}/1`), (route) =>
      route.fulfill({ json: envelope(COMPETITION) })
    );
    await page.route(path(`${competitions}/1/applications`), (route) =>
      route.fulfill({ json: envelope([]) })
    );
  });

  test("팀을 받지 못하면 편성 화면을 열지 않고, 다시 시도하면 기존 팀이 나온다", async ({
    page,
  }) => {
    const server = await failUntilFixed(page, `${competitions}/1/teams`, [TEAM]);
    await page.goto("/competitions/1/roster");

    await expect(page.getByText("편성 정보를 불러오지 못했습니다.")).toBeVisible(RETRIED);
    await expect(page.getByRole("button", { name: "팀 추가" })).toHaveCount(0);

    server.fixed = true;
    await page.getByRole("button", { name: "다시 시도" }).click();
    await expect(page.getByRole("button", { name: "팀 추가" })).toBeVisible();
    await expect(page.locator('input[value="기존 팀"]')).toBeVisible();
  });

  test("편성을 모두 비우기 전에 묻는다", async ({ page }) => {
    const player = {
      applicationId: 1,
      playerCode: "PLR_000001",
      riotName: "구름",
      riotNameTag: "KR1",
      position: "MID" as const,
    };
    await page.route(path(`${competitions}/1/teams`), (route) =>
      route.fulfill({ json: envelope([{ ...TEAM, roster: [player] }]) })
    );
    await page.goto("/competitions/1/roster");
    const clear = page.getByRole("main").getByRole("button", { name: "전체 비우기" });
    await clear.click();
    const dialog = page.getByRole("dialog", { name: "편성 비우기" });
    await dialog.getByRole("button", { name: "돌아가기" }).click();
    await expect(page.getByText("구름")).toBeVisible();

    await clear.click();
    await dialog.getByRole("button", { name: "전체 비우기" }).click();
    await expect(page.getByText("구름")).toHaveCount(0);
    await expect(clear).toBeDisabled();
  });

  test("로그인이 끊긴 사이 팀이 바뀌었으면 옛 편성을 되살리지 않는다", async ({ page }) => {
    const server = { teams: [TEAM], active: true };
    await page.route(path(`${competitions}/1/teams`), (route) =>
      route.fulfill({ json: envelope(server.teams) })
    );
    await page.route(path(`${competitions}/1/roster`), (route) => {
      server.active = false;
      return route.fulfill({ status: 401, json: { title: "Unauthorized", status: 401 } });
    });
    await page.route(path("/api/auth/me"), (route) =>
      server.active
        ? route.fallback()
        : route.fulfill({ status: 401, json: { title: "Unauthorized", status: 401 } })
    );
    await page.goto("/competitions/1/roster");
    await page.locator('input[value="기존 팀"]').fill("새 이름");
    await page.getByRole("button", { name: "로스터 확정" }).click();
    await expect(page.getByText("로그인 후 이용해주세요")).toBeVisible();

    server.active = true;
    server.teams = [TEAM, { ...TEAM, id: 8, name: "다른 운영진의 팀" }];
    await page.reload();

    await expect(page.locator('input[value="다른 운영진의 팀"]')).toBeVisible();
    await expect(page.locator('input[value="기존 팀"]')).toBeVisible();
    await expect(page.getByText("저장된 편성을 불러왔습니다")).toBeVisible();
  });
});

test.describe("서버 오류", () => {
  test.use({ auth: "member" });

  test("대회를 받지 못한 것과 없는 대회를 다르게 안내한다", async ({ page }) => {
    const server = await failUntilFixed(page, `${competitions}/1`, COMPETITION);
    await page.route(path(`${competitions}/1/teams`), (route) =>
      route.fulfill({ json: envelope([TEAM]) })
    );
    await page.goto("/competitions/1");
    await expect(page.getByText("대회 정보를 불러오지 못했습니다.")).toBeVisible(RETRIED);
    await expect(page.getByText("대회를 찾을 수 없습니다")).toHaveCount(0);

    server.fixed = true;
    await page.getByRole("button", { name: "다시 시도" }).click();
    await expect(page.getByText("겨울 대회").first()).toBeVisible();

    await page.goto("/competitions/2");
    await expect(page.getByText("대회를 찾을 수 없습니다")).toBeVisible();
  });

  test("전적을 받지 못하면 검색 결과가 없다고 하지 않는다", async ({ page }) => {
    await page.route(/\/api\/matches\//, (route) =>
      route.fulfill({ status: 500, json: { title: "Server Error", status: 500 } })
    );
    await page.goto("/summoners/구름/KR1");
    await expect(page.getByText("전적을 불러오지 못했습니다.")).toBeVisible(RETRIED);
    await expect(page.getByText("검색 결과가 없습니다")).toHaveCount(0);
  });

  test("로그인 확인이 실패하면 로그아웃된 것처럼 보이지 않고 다시 확인할 수 있다", async ({
    page,
  }) => {
    const server = { fixed: false };
    await page.route(path("/api/auth/me"), (route) =>
      server.fixed
        ? route.fallback()
        : route.fulfill({ status: 500, json: { title: "Server Error", status: 500 } })
    );
    await page.route(path(`/api/recruits/${MOCK_GUILD_KEY}`), (route) =>
      route.fulfill({ json: envelope([]) })
    );
    await page.goto("/recruits");
    await expect(page.getByText("로그인 상태를 확인하지 못했습니다.")).toBeVisible(RETRIED);
    await expect(page.getByText("로그인 후 이용해 주세요")).toHaveCount(0);

    server.fixed = true;
    await page.getByRole("button", { name: "로그인 다시 확인" }).click();
    await expect(page.getByRole("link", { name: "모집 만들기" })).toBeVisible();
  });

  test("로그인했던 사람이 메인에서 로그인 확인에 실패해도 소개 화면으로 바뀌지 않는다", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: /E2E 유저/ })).toBeVisible();

    await page.route(path("/api/auth/me"), (route) =>
      route.fulfill({ status: 500, json: { title: "Server Error", status: 500 } })
    );
    await page.reload();
    await expect(page.getByText("로그인 상태를 확인하지 못했습니다.")).toBeVisible(RETRIED);

    await page.unroute(path("/api/auth/me"));
    await page.route(path("/api/auth/me"), (route) =>
      route.fulfill({ json: envelope({ user: MOCK_USER }) })
    );
    await page.getByRole("button", { name: "다시 시도" }).click();
    await expect(page.getByRole("button", { name: /E2E 유저/ })).toBeVisible();
  });

  ["/competitions", "/user", "/summoners/구름/KR1"].forEach((url) => {
    test(`서버가 모두 응답하지 못해도 ${url}가 로딩에 머물지 않는다`, async ({ page }) => {
      await page.route("**/api/**", (route) =>
        route.fulfill({ status: 500, json: { title: "Server Error", status: 500 } })
      );
      await page.goto(url);
      const alert = page
        .getByRole("alert")
        .filter({ hasText: "로그인 상태를 확인하지 못했습니다." });
      await expect(alert).toBeVisible(RETRIED);
      // 안내가 잠깐 떴다가 로딩으로 돌아가는지 본다
      await page.waitForTimeout(1_000);
      await expect(alert).toBeVisible({ timeout: 1 });
    });
  });

  test("응답 형식이 어긋나도 헤더는 남고 새로고침할 수 있다", async ({ page }) => {
    await page.route(path(`/api/recruits/${MOCK_GUILD_KEY}`), (route) =>
      route.fulfill({ json: envelope({}) })
    );
    await page.goto("/recruits");
    await expect(page.getByRole("heading", { name: "화면을 표시하지 못했습니다" })).toBeVisible();
    await expect(page.getByRole("button", { name: "새로고침" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "주 메뉴" })).toBeVisible();
  });
});

test.describe("다시 시도 버튼", () => {
  test.use({ auth: "member", guildRole: "guildManager" });

  const retry = (page: Page) => page.getByRole("button", { name: "다시 시도" });

  ["/leaderboard", "/user", "/champion", "/recruits/1", "/recruits/1/edit"].forEach((url) => {
    test(`${url}는 서버 오류 때 다시 시도할 수 있다`, async ({ page }) => {
      await page.route(/\/api\/(statistics|recruits|leaderboard)/, (route) =>
        route.fulfill({ status: 500, json: { title: "Server Error", status: 500 } })
      );
      await page.goto(url);
      await expect(retry(page).first()).toBeVisible(RETRIED);
    });
  });

  test("없는 모집에는 다시 시도 버튼을 두지 않는다", async ({ page }) => {
    await page.goto("/recruits/1");
    await expect(page.getByText(/문제가 생겼어요|없는 모집이에요/)).toBeVisible();
    await expect(retry(page)).toHaveCount(0);
  });

  test("게시글을 받지 못해도 다시 시도하면 나온다", async ({ page }) => {
    const server = await failUntilFixed(page, "/api/posts", {
      items: [],
      totalCount: 0,
      totalPages: 0,
    });
    await page.goto("/board");
    await expect(page.getByText("글을 불러오지 못했습니다.")).toBeVisible(RETRIED);
    server.fixed = true;
    await retry(page).click();
    await expect(page.getByText("글을 불러오지 못했습니다.")).toHaveCount(0);
  });

  test("토너먼트 코드를 받지 못한 것을 빈 목록으로 보여 주지 않는다", async ({ page }) => {
    const server = await failUntilFixed(page, `/api/tournament/${MOCK_GUILD_KEY}/codes`, {
      codes: [],
    });
    await page.goto("/tournament/codes");
    await expect(page.getByText("코드 목록을 불러오지 못했습니다.")).toBeVisible(RETRIED);
    await expect(page.getByText(/대기 \d+ · 완료/)).toHaveCount(0);
    server.fixed = true;
    await retry(page).click();
    await expect(page.getByText("대기 0 · 완료 0")).toBeVisible();
  });
});

test.describe("브라우저 저장소", () => {
  test.use({ auth: "member" });

  test("저장소를 막은 브라우저에서도 화면이 열린다", async ({ page }) => {
    await page.addInitScript(() => {
      ["localStorage", "sessionStorage"].forEach((name) =>
        Object.defineProperty(window, name, {
          get: () => {
            throw new DOMException("denied", "SecurityError");
          },
        })
      );
    });
    await page.goto("/");
    await expect(page.getByRole("button", { name: /E2E 유저/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: "화면을 표시하지 못했습니다" })).toHaveCount(0);
  });

  test("손상된 최근 검색 기록은 버리고 나머지를 보여 준다", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem(
        "recentSearches",
        JSON.stringify([null, 1, { riotName: "구름", riotTag: "KR1" }])
      );
      localStorage.setItem("favoriteSearches", JSON.stringify([null, 1]));
    });
    await page.goto("/");
    await expect(page.getByText("구름").first()).toBeVisible();
  });
});

test.describe("작성 중인 내용", () => {
  test.use({ auth: "member" });

  const TITLE = "저녁 내전 같이 해요";
  const titleInput = (page: Page) => page.getByRole("textbox", { name: "제목" });

  test("링크와 뒤로 가기로 나가기 전에 묻는다", async ({ page }) => {
    await page.route(path(`/api/recruits/${MOCK_GUILD_KEY}`), (route) =>
      route.fulfill({ json: envelope([]) })
    );
    const answer = { leave: false, asked: 0 };
    page.on("dialog", (dialog) => {
      answer.asked += 1;
      return answer.leave ? dialog.accept() : dialog.dismiss();
    });
    await page.goto("/recruits");
    await page.getByRole("link", { name: "모집 만들기" }).click();
    await titleInput(page).fill(TITLE);

    await page.getByRole("link", { name: "대회", exact: true }).first().click();
    await expect.poll(() => answer.asked).toBe(1);
    await expect(titleInput(page)).toHaveValue(TITLE);

    await page.evaluate(() => window.history.back());
    await expect.poll(() => answer.asked).toBe(2);
    await expect(page).toHaveURL("/recruits/new");
    await expect(titleInput(page)).toHaveValue(TITLE);

    answer.leave = true;
    await page.evaluate(() => window.history.back());
    await expect(page).toHaveURL("/recruits");
    expect(answer.asked).toBe(3);
  });

  test("로그인이 만료돼도 다시 로그인하면 이어서 쓴다", async ({ page }) => {
    const session = { active: true };
    await page.route(path("/api/auth/me"), (route) =>
      session.active
        ? route.fallback()
        : route.fulfill({ status: 401, json: { title: "Unauthorized", status: 401 } })
    );
    await page.route(path(`/api/recruits/${MOCK_GUILD_KEY}`), (route) => {
      session.active = false;
      return route.fulfill({ status: 401, json: { title: "Unauthorized", status: 401 } });
    });
    await page.route(path("/api/auth/login"), (route) => {
      session.active = true;
      return route.fulfill({
        contentType: "text/html",
        body: "<script>location.replace('/')</script>",
      });
    });
    await page.goto("/recruits/new");
    await titleInput(page).fill(TITLE);
    await page.getByRole("button", { name: "모집 올리기" }).click();

    await expect(page.getByText("작성하던 내용을 이어서 쓸 수 있습니다")).toBeVisible();
    await page.getByRole("main").getByRole("button", { name: "디스코드로 로그인" }).click();

    await expect(page).toHaveURL("/recruits/new");
    await expect(titleInput(page)).toHaveValue(TITLE);
  });
});

test("후원 송금 단계에서 새로고침해도 이어 간다", async ({ page }) => {
  await page.goto("/donation");
  await page.locator("#donation-depositor").fill("홍길동");
  await page.reload();
  await expect(page.locator("#donation-depositor")).toHaveValue("홍길동");
});

test.describe("후원 송금 단계", () => {
  test.use({ auth: "member" });

  test("로그인이 풀린 채 돌아오면 계좌 대신 로그인을 안내한다", async ({ page }) => {
    await page.goto("/donation");
    await page.getByPlaceholder("랭킹과 최근 후원에 보일 이름").fill("가람");
    await page.locator("#donation-depositor").fill("홍길동");
    await page.getByRole("button", { name: "송금 정보 확인" }).click();
    const payTitle = page.getByRole("heading", { name: "하나은행으로 송금해 주세요" });
    await expect(payTitle).toBeVisible();

    await page.reload();
    await expect(payTitle).toBeVisible();

    let isExpired = true;
    await page.route(path("/api/auth/me"), (route) =>
      isExpired
        ? route.fulfill({ status: 401, json: { status: 401, title: "Unauthorized", detail: "" } })
        : route.fallback()
    );
    await page.reload();
    await expect(page.getByRole("heading", { name: "로그인이 필요합니다" })).toBeVisible();
    await expect(payTitle).toHaveCount(0);
    await expect(page.locator("#donation-depositor")).toHaveValue("홍길동");

    isExpired = false;
    await page.reload();
    await expect(payTitle).toBeVisible();
  });
});

test.describe("데모에서 쓴 후원 내용", () => {
  test.use({ auth: "member" });

  test("안내대로 로그인하고 돌아와도 남는다", async ({ page }) => {
    await page.route(path("/api/auth/login"), (route) =>
      route.fulfill({ status: 302, headers: { location: "/donation" } })
    );
    await page.goto("/about");
    await page.evaluate(() => sessionStorage.setItem("gmok:demo", "1"));
    await page.goto("/donation");
    await page.getByPlaceholder("랭킹과 최근 후원에 보일 이름").fill("가람");
    await page.locator("#donation-depositor").fill("홍길동");
    await page.getByRole("button", { name: "송금 정보 확인" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: /로그인/ }).click();

    await expect(dialog).toHaveCount(0);
    await expect(page).toHaveURL(/\/donation$/);
    expect(await page.evaluate(() => sessionStorage.getItem("gmok:demo"))).toBeNull();
    await expect(page.locator("#donation-depositor")).toHaveValue("홍길동");
  });
});

test("다른 사이트가 화면을 끼워 넣지 못하게 하는 헤더를 보낸다", async ({ request }) => {
  const responses = await Promise.all(
    ["/", "/recruits/12", "/privacy"].map((url) => request.get(url))
  );
  responses.forEach((response) => {
    expect(response.headers()).toMatchObject({
      "x-frame-options": "DENY",
      "content-security-policy": "frame-ancestors 'none'",
    });
  });
});

test("개인정보처리방침의 넓은 표가 휴대폰 화면을 밀지 않는다", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/privacy");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBe(0);
});

[320, 359, 360].forEach((width) => {
  test(`폭 ${width}px에서도 경기 상세의 아이템 6칸이 잘리지 않는다`, async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem("gmok:demo", "1"));
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/summoners/%EA%B9%80%EB%AF%BC%EC%A4%80/KR1");
    await page.getByRole("button", { name: "펼치기" }).first().click();
    await expect(page.getByText("피해량", { exact: true }).last()).toBeVisible();

    const clipped = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('[class*="grid-cols-[48px"] *'))
        .filter((el) => el.clientWidth > 0 && getComputedStyle(el).overflowX === "hidden")
        .filter((el) => el.scrollWidth > el.clientWidth && !el.classList.contains("truncate"))
        .map((el) => el.className)
    );
    expect(clipped).toEqual([]);
    const items = page.locator('[class*="grid-cols-3"]').last().locator("> *");
    await expect(items).toHaveCount(6);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
    ).toBe(0);
  });
});
