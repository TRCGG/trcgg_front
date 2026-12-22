import { RecruitListItem } from "@/data/types/recruit";
import { dayIndexOf, timeOf, todayIndex } from "./recruitTime";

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

const startMs = (item: RecruitListItem) =>
  item.startDate ? new Date(item.startDate).getTime() : Number.POSITIVE_INFINITY;

/** 내 신청을 시작 시각 순으로. 모바시는 맨 뒤 */
export const myRecruits = (items: RecruitListItem[]) =>
  items.filter((item) => item.myEntry).sort((a, b) => startMs(a) - startMs(b) || a.id - b.id);
