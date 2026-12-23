import { PositionDraft, pickMainPosition, toggleSubPosition } from "./positionRules";

const draft = (
  mainPosition: PositionDraft["mainPosition"],
  ...subPositions: PositionDraft["subPositions"]
): PositionDraft => ({ mainPosition, subPositions });

describe("주포지션 고르기", () => {
  it("부포지션에 있던 라인이면 부포지션에서 뺀다", () => {
    expect(pickMainPosition(draft("TOP", "MID", "ADC"), "MID")).toEqual(draft("MID", "ADC"));
  });

  it("나머지 네 라인이 모두 부포지션이 되면 전체로 합친다", () => {
    expect(pickMainPosition(draft(null, "TOP", "JUG", "MID", "ADC"), "SUP")).toEqual(
      draft("SUP", "ALL")
    );
  });
});

describe("부포지션 고르기", () => {
  it("다시 누르면 빠진다", () => {
    expect(toggleSubPosition(draft("TOP", "MID"), "MID")).toEqual(draft("TOP"));
  });

  it("전체와 라인은 함께 고를 수 없다", () => {
    expect(toggleSubPosition(draft("TOP", "MID", "ADC"), "ALL")).toEqual(draft("TOP", "ALL"));
    expect(toggleSubPosition(draft("TOP", "ALL"), "MID")).toEqual(draft("TOP", "MID"));
  });

  it("주포지션을 뺀 네 라인을 다 고르면 전체로 합친다", () => {
    expect(toggleSubPosition(draft("TOP", "JUG", "MID", "ADC"), "SUP")).toEqual(
      draft("TOP", "ALL")
    );
  });

  it("주포지션을 아직 안 골랐으면 합치지 않는다", () => {
    const all = toggleSubPosition(draft(null, "TOP", "JUG", "MID", "ADC"), "SUP");
    expect(all.subPositions).toHaveLength(5);
  });
});
