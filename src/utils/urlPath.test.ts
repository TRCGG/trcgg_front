import { currentPath, currentPathWithQuery, parsePathParams } from "@/utils/urlPath";

describe("parsePathParams", () => {
  const SUMMONER = "/summoners/[riotName]/[riotTag]";

  it("주소에서 동적 자리의 값을 읽는다", () => {
    expect(parsePathParams("/recruits/[recruitId]", "/recruits/12/edit")).toEqual({
      recruitId: "12",
    });
  });

  it("인코딩된 이름을 풀고, 이름 안의 슬래시는 자리를 나누지 않는다", () => {
    expect(
      parsePathParams(SUMMONER, `/summoners/${encodeURIComponent("한글 이름/a")}/KR1`)
    ).toEqual({ riotName: "한글 이름/a", riotTag: "KR1" });
  });

  it("빈 자리는 값을 만들지 않는다", () => {
    expect(parsePathParams(SUMMONER, "/summoners/a")).toEqual({ riotName: "a" });
    expect(parsePathParams(SUMMONER, "/summoners/a/")).toEqual({ riotName: "a" });
  });

  it("풀 수 없는 글자가 있어도 던지지 않는다", () => {
    expect(parsePathParams(SUMMONER, "/summoners/100%/KR1").riotName).toBe("100%");
  });
});

describe("지금 주소", () => {
  beforeEach(() =>
    window.history.replaceState(null, "", "/summoners/a%20b/KR1?tab=h2h&vs=c%23d#x")
  );

  it("경로·쿼리·해시를 그대로 돌려준다", () => {
    expect(currentPath()).toBe("/summoners/a%20b/KR1?tab=h2h&vs=c%23d#x");
  });

  it("다른 쿼리는 두고 지정한 것만 바꾸거나 지운다", () => {
    expect(currentPathWithQuery({ tab: "champion" })).toBe(
      "/summoners/a%20b/KR1?tab=champion&vs=c%23d"
    );
    expect(currentPathWithQuery({ tab: null, vs: null })).toBe("/summoners/a%20b/KR1");
  });
});
