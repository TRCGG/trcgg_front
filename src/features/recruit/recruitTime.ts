import { RECRUIT_DAYS, RecruitDay } from "@/data/types/recruit";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const KST_OFFSET_MS = 9 * HOUR_MS;

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export const DAY_LABEL: Record<RecruitDay, string> = {
  MON: "월",
  TUE: "화",
  WED: "수",
  THU: "목",
  FRI: "금",
  SAT: "토",
  SUN: "일",
};

const pad = (n: number) => String(n).padStart(2, "0");

const toMs = (iso: string) => new Date(iso).getTime();

// 백엔드가 날짜 범위를 KST로 판정하므로 보는 사람의 시간대와 무관하게 KST로 계산한다.
const kst = (ms: number) => {
  const d = new Date(ms + KST_OFFSET_MS);
  return {
    month: d.getUTCMonth() + 1,
    date: d.getUTCDate(),
    weekday: WEEKDAYS[d.getUTCDay()],
    time: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`,
    dayIndex: Math.floor((ms + KST_OFFSET_MS) / DAY_MS),
  };
};

const kstDay = (dayIndex: number) => kst(dayIndex * DAY_MS - KST_OFFSET_MS);

/** KST 날짜를 1970-01-01부터 센 일수 */
export const dayIndexOf = (iso: string) => kst(toMs(iso)).dayIndex;

export const todayIndex = (now: number) => kst(now).dayIndex;

export const timeOf = (iso: string) => kst(toMs(iso)).time;

export const toIso = (dayIndex: number, time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return new Date(
    dayIndex * DAY_MS - KST_OFFSET_MS + hour * HOUR_MS + minute * MINUTE_MS
  ).toISOString();
};

/** 12월 16일 (수) */
export const dateLabel = (dayIndex: number) => {
  const { month, date, weekday } = kstDay(dayIndex);
  return `${month}월 ${date}일 (${weekday})`;
};

export const dayOfMonth = (dayIndex: number) => kstDay(dayIndex).date;

export const weekdayOf = (dayIndex: number) => kstDay(dayIndex).weekday;

/** 오늘 / 내일 / 2일 뒤 / 어제 / 3일 전 */
export const relativeDay = (dayIndex: number, now: number) => {
  const diff = dayIndex - todayIndex(now);
  if (diff === 0) return "오늘";
  if (diff === 1) return "내일";
  if (diff === -1) return "어제";
  return diff > 0 ? `${diff}일 뒤` : `${-diff}일 전`;
};

export const minutesUntil = (iso: string, now: number) => Math.ceil((toMs(iso) - now) / MINUTE_MS);

export const untilLabel = (iso: string, now: number) => {
  const minutes = minutesUntil(iso, now);
  if (minutes <= 0) return "시작 시각 지남";
  if (minutes < 60) return `${minutes}분 뒤`;
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? `${hours}시간 뒤` : `${Math.floor(hours / 24)}일 뒤`;
};

/** 오늘 21:00 */
export const dayTimeLabel = (iso: string, now: number) =>
  `${relativeDay(dayIndexOf(iso), now)} ${timeOf(iso)}`;

/** 12월 16일 13:12 */
export const dateTimeLabel = (iso: string) => {
  const { month, date, time } = kst(toMs(iso));
  return `${month}월 ${date}일 ${time}`;
};

/** 2130, 21:30, 21시 30분, 21을 HH:mm으로 읽는다. 시각이 아니면 null. */
export const parseTime = (text: string) => {
  const match =
    /^(\d{1,2})(\d{2})$/.exec(text.trim()) ??
    /^(\d{1,2})(?:\s*[:시]\s*(?:(\d{1,2})\s*분?)?)?$/.exec(text.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2] ?? 0);
  return hour < 24 && minute < 60 ? `${pad(hour)}:${pad(minute)}` : null;
};

const HALF_HOURS = Array.from(
  { length: 48 },
  (_, i) => `${pad(Math.floor(i / 2))}:${i % 2 === 0 ? "00" : "30"}`
);

/** 30분 단위 목록. 다른 단위로 저장된 시각을 고칠 때 값이 사라지지 않게 끼워 넣는다. */
export const timeOptions = (current?: string) =>
  current && !HALF_HOURS.includes(current) ? [...HALF_HOURS, current].sort() : HALF_HOURS;

export const sortDays = (days: RecruitDay[]) => RECRUIT_DAYS.filter((day) => days.includes(day));
