import { expect, test } from "./fixtures";

// public/_redirects에 규칙이 빠지면 404가 되거나 다른 페이지의 HTML이 나온다
test.describe("주소를 직접 열었을 때 받는 페이지", () => {
  [
    ["/recruits/1", "/recruits/[recruitId]"],
    ["/recruits/1/edit", "/recruits/[recruitId]/edit"],
    ["/recruits/new", "/recruits/new"],
    ["/competitions/1", "/competitions/[competitionId]"],
    ["/competitions/1/roster", "/competitions/[competitionId]/roster"],
    ["/competitions/1/applications", "/competitions/[competitionId]/applications"],
    ["/competitions/1/apply", "/competitions/[competitionId]/apply"],
    ["/competitions/new", "/competitions/new"],
    ["/board/1", "/board/[postId]"],
    ["/board/admin", "/board/admin"],
    ["/board/admin/new", "/board/admin/new"],
    ["/board/admin/1", "/board/admin/[postId]"],
    ["/summoners/%EA%B5%AC%EB%A6%84", "/summoners/[riotName]"],
    ["/summoners/%EA%B5%AC%EB%A6%84/KR1", "/summoners/[riotName]/[riotTag]"],
  ].forEach(([url, route]) => {
    test(`${url} → ${route}`, async ({ request }) => {
      const response = await request.get(url);
      expect(response.status()).toBe(200);
      expect(await response.text()).toContain(`"page":"${route}"`);
    });
  });
});

test("빌드된 JS·CSS는 브라우저가 1년 동안 캐시한다", async ({ request }) => {
  const html = await (await request.get("/")).text();
  const asset = html.match(/\/_next\/static\/[^"]+\.js/)?.[0];
  expect(asset).toBeDefined();
  const response = await request.get(asset ?? "");
  expect(response.headers()["cache-control"]).toBe("public,max-age=31536000,immutable");
});
