import { RecruitDetail, RecruitEntry } from "@/data/types/recruit";
import type { LanePosition } from "@/data/types/h2h";
import { makeDetail, makeEntry, makeTeam } from "@/testUtils/recruit";
import { freeSeats, laneSeats, vacancyText } from "./recruitSeats";

const inLane = (lane: LanePosition, ...ids: number[]) => ids.map((id) => makeEntry(id, { lane }));

const seatOf = (detail: RecruitDetail, lane: LanePosition, canJoin = true) => {
  const seat = laneSeats(detail, canJoin).find((item) => item.lane === lane);
  if (!seat) throw new Error(`${lane} 없음`);
  return seat;
};

const meIn = (lane: LanePosition, teamNo: number | null): RecruitDetail["me"] => ({
  entry: { entryId: 99, order: 99, teamNo, lane },
  canEdit: false,
  canCancelOthers: false,
});

describe("laneSeats", () => {
  it("빈자리가 있으면 그 경기에 앉는다", () => {
    const detail = makeDetail({ teams: [makeTeam(1, inLane("TOP", 1))] });
    expect(seatOf(detail, "TOP")).toMatchObject({ filled: 1, capacity: 2, joinAt: { teamNo: 1 } });
  });

  it("첫 경기의 라인이 차면 다음 경기로 간다", () => {
    const detail = makeDetail({
      customSize: 20,
      teams: [makeTeam(1, inLane("TOP", 1, 2)), makeTeam(2)],
    });
    expect(seatOf(detail, "TOP").joinAt).toEqual({ teamNo: 2 });
  });

  it("라인이 다 차면 대기로, 대기도 차면 신청할 수 없다", () => {
    const teams = [makeTeam(1, inLane("TOP", 1, 2))];
    expect(seatOf(makeDetail({ teams }), "TOP").joinAt).toBe("wait");
    const wait = { entries: inLane("TOP", 3, 4) };
    expect(seatOf(makeDetail({ teams, wait }), "TOP").joinAt).toBeNull();
  });

  it("라인을 옮길 때는 지금 있는 경기의 빈자리를 먼저 고른다", () => {
    const detail = makeDetail({
      customSize: 20,
      teams: [makeTeam(1), makeTeam(2)],
      me: meIn("MID", 2),
    });
    expect(seatOf(detail, "TOP").joinAt).toEqual({ teamNo: 2 });
    expect(seatOf(detail, "MID").joinAt).toBeNull();
  });

  it("참가 중이면 대기로 내려갈 수 없지만, 대기 중이면 다른 라인 대기로 옮길 수 있다", () => {
    const teams = [makeTeam(1, inLane("TOP", 1, 2))];
    expect(seatOf(makeDetail({ teams, me: meIn("MID", 1) }), "TOP").joinAt).toBeNull();
    expect(seatOf(makeDetail({ teams, me: meIn("MID", null) }), "TOP").joinAt).toBe("wait");
  });

  it("신청할 수 없는 사람에게는 자리를 열지 않는다", () => {
    expect(laneSeats(makeDetail(), false).every(({ joinAt }) => joinAt === null)).toBe(true);
  });
});

describe("freeSeats", () => {
  const people = (count: number, from = 1): RecruitEntry[] =>
    Array.from({ length: count }, (_, i) => makeEntry(from + i));
  const free = (overrides: Partial<RecruitDetail>) =>
    makeDetail({ positionMode: "FREE", ...overrides });

  it("자리가 남으면 참가, 다 차면 대기를 연다", () => {
    expect(freeSeats(free({ teams: [makeTeam(1, people(9))] }), true)).toMatchObject({
      canJoinSeat: true,
      canJoinWait: false,
      showWait: false,
    });
    expect(freeSeats(free({ teams: [makeTeam(1, people(10))] }), true)).toMatchObject({
      canJoinSeat: false,
      canJoinWait: true,
      showWait: true,
    });
  });

  it("대기 10명이 차면 더 받지 않는다", () => {
    const detail = free({
      teams: [makeTeam(1, people(10))],
      wait: { entries: people(10, 11) },
    });
    expect(freeSeats(detail, true).canJoinWait).toBe(false);
  });

  it("자랭과 칼바람에는 대기가 없다", () => {
    const detail = free({ recruitType: "FLEX", customSize: null, teams: [makeTeam(1, people(5))] });
    expect(freeSeats(detail, true)).toMatchObject({
      capacity: 5,
      canJoinSeat: false,
      canJoinWait: false,
      showWait: false,
    });
  });
});

describe("vacancyText", () => {
  const fourLanes = (["TOP", "JUG", "MID", "ADC"] as const).flatMap((lane, i) =>
    inLane(lane, i * 2 + 1, i * 2 + 2)
  );

  it("한 라인만 남으면 라인 이름을 붙인다", () => {
    const detail = makeDetail({ teams: [makeTeam(1, [...fourLanes, ...inLane("SUP", 9)])] });
    expect(vacancyText(detail)).toMatch(/^\S+ 1자리 남았어요$/);
    expect(vacancyText(makeDetail())).toBe("10자리 남았어요");
  });

  it("다 찼거나 종료됐으면 그대로 알린다", () => {
    const full = makeDetail({ teams: [makeTeam(1, [...fourLanes, ...inLane("SUP", 9, 10)])] });
    expect(vacancyText(full)).toBe("정원이 다 찼어요");
    expect(vacancyText({ ...full, isClosed: true })).toBe("종료된 모집이에요");
  });
});
