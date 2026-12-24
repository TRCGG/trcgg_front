import { expect, test } from "./fixtures";

const segmentsOf = (route: string) => JSON.stringify(route.split("/")).replaceAll('"', '\\"');

// public/_redirects에 규칙이 빠지면 404가 되거나 다른 페이지의 HTML이 나온다
test.describe("주소를 직접 열었을 때 받는 페이지", () => {
  [
    ["/recruits/1", "/recruits/_"],
    ["/recruits/1/edit", "/recruits/_/edit"],
    ["/recruits/new", "/recruits/new"],
    ["/competitions/1", "/competitions/_"],
    ["/competitions/1/roster", "/competitions/_/roster"],
    ["/competitions/1/applications", "/competitions/_/applications"],
    ["/competitions/1/apply", "/competitions/_/apply"],
    ["/competitions/new", "/competitions/new"],
    ["/board/1", "/board/_"],
    ["/board/admin", "/board/admin"],
    ["/board/admin/new", "/board/admin/new"],
    ["/board/admin/1", "/board/admin/_"],
    ["/summoners/%EA%B5%AC%EB%A6%84", "/summoners/_"],
    ["/summoners/%EA%B5%AC%EB%A6%84/KR1", "/summoners/_/_"],
  ].forEach(([url, route]) => {
    test(`${url} → ${route}`, async ({ request }) => {
      const response = await request.get(url);
      expect(response.status()).toBe(200);
      // 빌드할 때의 주소가 HTML에 남는다
      expect(await response.text()).toContain(`\\"c\\":${segmentsOf(route)}`);
    });

    // 규칙이 빠지면 새로고침으로 이동하거나, 링크를 미리 받는 요청을 끝없이 되풀이한다
    test(`${url}의 이동용 데이터 → ${route}`, async ({ request }) => {
      const data = await request.get(`${url}.txt`);
      expect(data.status()).toBe(200);
      expect(await data.text()).toContain(`"c":${JSON.stringify(route.split("/"))}`);

      const prefetch = await request.get(`${url}/__next._tree.txt`);
      expect(prefetch.status()).toBe(200);
      const original = await request.get(`${route}/__next._tree.txt`);
      expect(await prefetch.text()).toBe(await original.text());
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
