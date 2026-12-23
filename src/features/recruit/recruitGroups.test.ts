import { RecruitListItem } from "@/data/types/recruit";
import { makeListItem } from "@/testUtils/recruit";
import { canApply, conflictsOf, groupByDay, isMoveLocked, myRecruits } from "./recruitGroups";
import { todayIndex } from "./recruitTime";

const iso = (kst: string) => new Date(`${kst}+09:00`).toISOString();
const NOW = new Date("2026-12-16T20:00:00+09:00").getTime();
const TODAY = todayIndex(NOW);

const startsAt = (id: number, kst: string, overrides: Partial<RecruitListItem> = {}) =>
  makeListItem({ id, startDate: iso(kst), ...overrides });
const mobasi = (id: number, overrides: Partial<RecruitListItem> = {}) =>
  makeListItem({ id, startMode: "MOBASI", startDate: null, ...overrides });

const shape = (items: RecruitListItem[], newestFirst: boolean) =>
  groupByDay(items, NOW, newestFirst).map(({ dayIndex, mobasi: m, slots }) => ({
    day: dayIndex - TODAY,
    mobasi: m.map(({ id }) => id),
    slots: slots.map(({ time, items: list }) => [time, list.map(({ id }) => id)]),
  }));

describe("groupByDay", () => {
  const items = [
    startsAt(1, "2026-12-17T21:00:00"),
    startsAt(2, "2026-12-16T22:00:00"),
    startsAt(3, "2026-12-16T21:00:00"),
    startsAt(4, "2026-12-16T21:00:00"),
  ];

  it("날짜와 시각 순으로 묶고, 모바시는 오늘에 둔다", () => {
    expect(shape([...items, mobasi(5)], false)).toEqual([
      {
        day: 0,
        mobasi: [5],
        slots: [
          ["21:00", [3, 4]],
          ["22:00", [2]],
        ],
      },
      { day: 1, mobasi: [], slots: [["21:00", [1]]] },
    ]);
  });

  it("종료 목록은 최근 날짜·시각이 위로 오고, 모바시는 종료된 날에 둔다", () => {
    const closed = mobasi(5, { isClosed: true, closeDate: iso("2026-12-14T23:00:00") });
    expect(shape([...items, closed], true)).toEqual([
      { day: 1, mobasi: [], slots: [["21:00", [1]]] },
      {
        day: 0,
        mobasi: [],
        slots: [
          ["22:00", [2]],
          ["21:00", [3, 4]],
        ],
      },
      { day: -2, mobasi: [5], slots: [] },
    ]);
  });
});

describe("시간이 겹치는 모집", () => {
  const applied = startsAt(2, "2026-12-16T21:01:00", { status: "CONFIRMED" });
  const target = makeListItem({
    id: 1,
    applyBlock: "recruit-time-conflict",
    myTimeConflicts: [{ recruitId: 2, title: "", startDate: iso("2026-12-16T21:01:00") }],
  });

  it("겹치는 내 신청만 고른다", () => {
    expect(conflictsOf(target, [target, applied, makeListItem({ id: 3 })])).toEqual([applied]);
    expect(conflictsOf(undefined, [applied])).toEqual([]);
  });

  it("확정된 모집이 60분 안에 시작하면 옮길 수 없다", () => {
    expect(isMoveLocked([applied], NOW)).toBe(false);
    expect(isMoveLocked([applied], NOW + 60_000)).toBe(true);
    expect(isMoveLocked([{ ...applied, status: "OPEN" }], NOW + 60_000)).toBe(false);
  });

  it("옮길 수 있고 자리가 있으면 신청할 수 있는 모집으로 본다", () => {
    expect(canApply(target, [applied], NOW)).toBe(true);
    expect(canApply(target, [applied], NOW + 60_000)).toBe(false);
    expect(canApply({ ...target, entryCount: 19 }, [applied], NOW)).toBe(true);
    expect(canApply({ ...target, entryCount: 20 }, [applied], NOW)).toBe(false);
  });
});

it("이미 신청했거나 막힌 모집은 신청할 수 없다", () => {
  expect(canApply(makeListItem(), [], NOW)).toBe(true);
  expect(canApply(makeListItem({ myEntry: { teamNo: 1, lane: "TOP" } }), [], NOW)).toBe(false);
  expect(canApply(makeListItem({ applyBlock: "riot-link-required" }), [], NOW)).toBe(false);
});

it("내 신청을 시작 순으로 두고 모바시는 맨 뒤에 둔다", () => {
  const myEntry = { teamNo: 1, lane: null };
  const items = [
    mobasi(1, { myEntry }),
    startsAt(2, "2026-12-17T21:00:00", { myEntry }),
    startsAt(3, "2026-12-16T21:00:00", { myEntry }),
    startsAt(4, "2026-12-16T20:30:00"),
  ];
  expect(myRecruits(items).map(({ id }) => id)).toEqual([3, 2, 1]);
});
