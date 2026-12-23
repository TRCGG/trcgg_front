import { RECRUIT_WAIT_CAPACITY, RecruitListItem } from "@/data/types/recruit";
import { totalCapacity } from "./recruitMeta";
import { dayIndexOf, minutesUntil, timeOf, todayIndex } from "./recruitTime";

export interface RecruitTimeSlot {
  time: string;
  startDate: string;
  items: RecruitListItem[];
}

export interface RecruitDayGroup {
  dayIndex: number;
  mobasi: RecruitListItem[];
  slots: RecruitTimeSlot[];
}

const dayOf = (item: RecruitListItem, now: number) => {
  if (item.startDate) return dayIndexOf(item.startDate);
  // 모바시는 시작 시각이 없다. 모집 중이면 오늘, 끝났으면 종료된 날에 둔다.
  return item.isClosed ? dayIndexOf(item.closeDate) : todayIndex(now);
};

/** 날짜 → 시각 순으로 묶는다. 종료 목록은 최근 날짜가 위로 온다. */
export const groupByDay = (
  items: RecruitListItem[],
  now: number,
  newestFirst: boolean
): RecruitDayGroup[] => {
  const days = new Map<number, RecruitDayGroup>();
  items.forEach((item) => {
    const dayIndex = dayOf(item, now);
    const group = days.get(dayIndex) ?? { dayIndex, mobasi: [], slots: [] };
    days.set(dayIndex, group);
    if (!item.startDate) {
      group.mobasi.push(item);
      return;
    }
    const time = timeOf(item.startDate);
    const slot = group.slots.find((s) => s.time === time);
    if (slot) slot.items.push(item);
    else group.slots.push({ time, startDate: item.startDate, items: [item] });
  });

  const direction = newestFirst ? -1 : 1;
  const groups = [...days.values()].sort((a, b) => (a.dayIndex - b.dayIndex) * direction);
  groups.forEach((group) => group.slots.sort((a, b) => a.time.localeCompare(b.time) * direction));
  return groups;
};

/** 확정된 모집이 이 시간 안에 시작하면 다른 모집으로 옮기지 못하게 한다. */
const MOVE_LOCK_MINUTES = 60;

/** 겹치는 내 신청 때문에 옮기기도 막혔는지 */
export const isMoveLocked = (conflicts: RecruitListItem[], now: number) =>
  conflicts.some(
    ({ status, startDate }) =>
      status === "CONFIRMED" && startDate && minutesUntil(startDate, now) <= MOVE_LOCK_MINUTES
  );

/** 이 모집과 시간이 겹치는 내 신청들 */
export const conflictsOf = (item: RecruitListItem | undefined, openItems: RecruitListItem[]) =>
  openItems.filter((other) =>
    item?.myTimeConflicts.some((conflict) => conflict.recruitId === other.id)
  );

/** 서버는 시간 겹침을 자리 없음보다 먼저 알려 주므로, 겹치는 모집이 찼는지는 여기서 센다. */
const isFull = (item: RecruitListItem) =>
  item.entryCount >=
  totalCapacity(item) + (item.recruitType === "CUSTOM" ? RECRUIT_WAIT_CAPACITY : 0);

/** 시간이 겹쳐도 옮길 수 있으면 신청할 수 있는 모집으로 본다. */
export const canApply = (item: RecruitListItem, openItems: RecruitListItem[], now: number) => {
  if (item.myEntry) return false;
  if (item.applyBlock === "recruit-time-conflict") {
    return !isFull(item) && !isMoveLocked(conflictsOf(item, openItems), now);
  }
  return item.applyBlock === null;
};

const startMs = (item: RecruitListItem) =>
  item.startDate ? new Date(item.startDate).getTime() : Number.POSITIVE_INFINITY;

/** 내 신청을 시작 시각 순으로. 모바시는 맨 뒤 */
export const myRecruits = (items: RecruitListItem[]) =>
  items.filter((item) => item.myEntry).sort((a, b) => startMs(a) - startMs(b) || a.id - b.id);
