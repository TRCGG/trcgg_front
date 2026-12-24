import { getFavoriteSearches, toggleFavoriteSearch } from "./favoriteSearches";
import { addRecentSearch, getRecentSearches, removeRecentSearch } from "./recentSearches";

const player = (riotName: string, riotTag = "KR1") => ({ riotName, riotTag });

beforeEach(() => localStorage.clear());

describe("최근 검색어", () => {
  it("다시 검색하면 중복 없이 맨 앞으로 온다", () => {
    ["가", "나", "가"].forEach((name) => addRecentSearch(player(name)));
    expect(getRecentSearches()).toEqual([player("가"), player("나")]);
  });

  it("최근 10개만 남긴다", () => {
    Array.from({ length: 12 }, (_, i) => addRecentSearch(player(`${i}`)));
    const names = getRecentSearches().map(({ riotName }) => riotName);
    expect(names).toHaveLength(10);
    expect(names[0]).toBe("11");
  });

  it("태그까지 같은 것만 지운다", () => {
    addRecentSearch(player("가", "KR1"));
    addRecentSearch(player("가", "KR2"));
    removeRecentSearch("가", "KR1");
    expect(getRecentSearches()).toEqual([player("가", "KR2")]);
  });

  it("태그가 없으면 저장하지 않는다", () => {
    addRecentSearch(player("가", ""));
    expect(getRecentSearches()).toEqual([]);
  });
});

it("즐겨찾기를 켜고 끈다", () => {
  expect(toggleFavoriteSearch(player("가"))).toBe(true);
  expect(getFavoriteSearches()).toEqual([player("가")]);
  expect(toggleFavoriteSearch(player("가"))).toBe(false);
  expect(getFavoriteSearches()).toEqual([]);
});

describe("저장된 값이 깨졌을 때", () => {
  beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
  });
  afterEach(() => jest.restoreAllMocks());

  it.each(["{", '{"a":1}'])("%s이면 빈 목록으로 본다", (stored) => {
    localStorage.setItem("recentSearches", stored);
    localStorage.setItem("favoriteSearches", stored);
    expect(getRecentSearches()).toEqual([]);
    expect(getFavoriteSearches()).toEqual([]);
  });

  it("소환사가 아닌 값은 버리고 나머지는 살린다", () => {
    const stored = JSON.stringify([null, 1, { riotName: "가" }, player("나")]);
    localStorage.setItem("recentSearches", stored);
    localStorage.setItem("favoriteSearches", stored);
    expect(getRecentSearches()).toEqual([player("나")]);
    expect(getFavoriteSearches()).toEqual([player("나")]);
  });
});
