import { RecruitLog } from "@/data/types/recruit";
import { logText } from "./recruitLogText";

const log = (overrides: Partial<RecruitLog>): RecruitLog => ({
  type: "APPLY",
  actor: { memberId: "a", displayName: "가람" },
  target: null,
  detail: null,
  createDate: "2026-12-16T03:00:00.000Z",
  ...overrides,
});

describe("수정 기록", () => {
  const update = (changes: Record<string, { from: unknown; to: unknown }>) =>
    logText(log({ type: "UPDATE", detail: { changes } }));

  it("바뀐 값을 화면 문구로 바꾸고 빈 값은 없음으로 적는다", () => {
    expect(
      update({
        minTier: { from: null, to: "GOLD" },
        startDate: { from: "2026-12-16T12:00:00.000Z", to: null },
        series: { from: "BO3", to: "BO5" },
      })
    ).toBe("최소 티어 없음 → 골드 · 시작 시간 12월 16일 21:00 → 없음 · 판수 3판 2선 → 5판 3선");
  });

  it("모르는 항목은 빼고, 남은 것이 없으면 기본 문구를 쓴다", () => {
    expect(update({ secret: { from: 1, to: 2 } })).toBe("규칙을 바꿨어요");
    expect(logText(log({ type: "UPDATE" }))).toBe("규칙을 바꿨어요");
  });
});

describe("취소 기록", () => {
  const detail = { teamNo: 1, lane: null, reason: "야근" };

  it("본인이 취소하면 자리와 사유만 적는다", () => {
    const target = { memberId: "a", displayName: "가람" };
    expect(logText(log({ type: "CANCEL", target, detail }))).toBe("참가 · “야근”");
  });

  it("운영진이 취소하면 누구의 신청인지 적는다", () => {
    const target = { memberId: "b", displayName: "나래" };
    expect(logText(log({ type: "CANCEL", target, detail: { ...detail, reason: "" } }))).toBe(
      "나래 님 · 참가"
    );
  });
});

it("대기에서 올라간 사람의 이름을 적는다", () => {
  const target = { memberId: "b", displayName: "나래" };
  expect(logText(log({ type: "PROMOTE", target }))).toContain("나래 님");
  expect(logText(log({ type: "PROMOTE" }))).toContain("대기자 님");
});
