import { expect, test } from "./fixtures";

const titleTag = (title: string) => new RegExp(`<title[^>]*>${title}</title>`);
const NOINDEX = /<meta name="robots" content="noindex"\s*\/?>/;

// 크롤러는 자바스크립트를 돌리기 전의 HTML을 보므로 서버가 준 원본을 확인한다
test.describe("서버가 주는 HTML의 제목과 색인 여부", () => {
  [
    ["/", "GMOK - 롤 내전 전적·통계"],
    ["/faq", "자주 묻는 질문 - GMOK"],
    ["/guide", "이용방법 - GMOK"],
    ["/board", "게시판 - GMOK"],
  ].forEach(([url, title]) => {
    test(`${url}는 색인한다`, async ({ request }) => {
      const html = await (await request.get(url)).text();
      expect(html).toMatch(titleTag(title));
      expect(html).not.toMatch(NOINDEX);
    });
  });

  [
    ["/recruits", "게임모집 - GMOK"],
    ["/competitions", "대회 - GMOK"],
    ["/competitions/1/apply", "참가 신청 - GMOK"],
    ["/clan/upload", "업로드 권한 관리 - GMOK"],
    ["/me", "마이페이지 - GMOK"],
  ].forEach(([url, title]) => {
    test(`${url}는 색인하지 않는다`, async ({ request }) => {
      const html = await (await request.get(url)).text();
      expect(html).toMatch(titleTag(title));
      expect(html).toMatch(NOINDEX);
    });
  });

  test("소환사 페이지는 결과를 알기 전이라 색인을 막지 않는다", async ({ request }) => {
    const response = await request.get("/summoners/%EA%B5%AC%EB%A6%84/KR1");
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toMatch(titleTag("GMOK - 전적 검색"));
    expect(html).not.toMatch(NOINDEX);
  });
});
