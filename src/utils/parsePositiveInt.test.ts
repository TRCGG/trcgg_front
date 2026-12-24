import parsePositiveInt from "@/utils/parsePositiveInt";

describe("parsePositiveInt", () => {
  it.each([
    ["1", 1],
    ["42", 42],
  ])("%s을 번호로 읽는다", (input, expected) => {
    expect(parsePositiveInt(input)).toBe(expected);
  });

  it.each(["-1", "0", "1.5", "1e3", "", " 1", "abc", "99999999999999999999", undefined, 1])(
    "%p은 번호가 아니다",
    (input) => {
      expect(parsePositiveInt(input)).toBeNull();
    }
  );
});
