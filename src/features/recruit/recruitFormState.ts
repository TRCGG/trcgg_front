import {
  RECRUIT_START_DATE_DAYS,
  RecruitBanPick,
  RecruitDay,
  RecruitDetail,
  RecruitInput,
  RecruitPositionMode,
  RecruitRules,
  RecruitSchedule,
  RecruitScheduleInput,
  RecruitSeries,
  RecruitStartMode,
  RecruitTier,
  RecruitType,
} from "@/data/types/recruit";
import { TYPE_LABEL } from "./recruitMeta";
import {
  DAY_LABEL,
  dayIndexOf,
  sortDays,
  timeOf,
  todayIndex,
  toIso,
  weekdayOf,
} from "./recruitTime";

const DEFAULT_TIME = "21:00";
export const DEFAULT_CLOSE_TIME = "23:30";

/** 모집과 정기 내전이 함께 쓰는 입력 */
export interface RuleForm {
  title: string;
  positionMode: RecruitPositionMode;
  customSize: number;
  series: RecruitSeries;
  banPick: RecruitBanPick;
  minTier: RecruitTier | null;
  maxTier: RecruitTier | null;
  prizeGiver: string;
  prizeItem: string;
}

export interface RecruitFormState extends RuleForm {
  recruitType: RecruitType;
  aramSize: number;
  startMode: RecruitStartMode;
  startDay: number;
  startTime: string;
  /** null이면 종료 시간을 서버에 맡긴다(6시간 뒤) */
  closeDay: number | null;
  closeTime: string;
}

export interface ScheduleFormState extends RuleForm {
  days: RecruitDay[];
  startTime: string;
}

const EMPTY_RULES: RuleForm = {
  title: "",
  positionMode: "LANE",
  customSize: 10,
  series: "BO3",
  banPick: "FEARLESS",
  minTier: null,
  maxTier: null,
  prizeGiver: "",
  prizeItem: "",
};

const rulesOf = (
  r: Pick<
    RecruitRules,
    "positionMode" | "series" | "banPick" | "customSize" | "condition" | "prize"
  > & { title: string }
): RuleForm => ({
  title: r.title,
  positionMode: r.positionMode ?? EMPTY_RULES.positionMode,
  customSize: r.customSize ?? EMPTY_RULES.customSize,
  series: r.series ?? EMPTY_RULES.series,
  banPick: r.banPick ?? EMPTY_RULES.banPick,
  minTier: r.condition.minTier,
  maxTier: r.condition.maxTier,
  prizeGiver: r.prize?.giver ?? "",
  prizeItem: r.prize?.item ?? "",
});

/** 오늘 저녁 9시, 이미 지났으면 내일 저녁 9시 */
const defaultStartDay = (now: number) => {
  const today = todayIndex(now);
  return new Date(toIso(today, DEFAULT_TIME)).getTime() > now ? today : today + 1;
};

export const newRecruitForm = (now: number): RecruitFormState => ({
  ...EMPTY_RULES,
  recruitType: "CUSTOM",
  aramSize: 5,
  startMode: "TIME",
  startDay: defaultStartDay(now),
  startTime: DEFAULT_TIME,
  closeDay: null,
  closeTime: DEFAULT_CLOSE_TIME,
});

export const autoTitle = (form: RecruitFormState) =>
  form.startMode === "MOBASI"
    ? `모바시 ${TYPE_LABEL[form.recruitType]}`
    : `${weekdayOf(form.startDay)}요일 ${form.startTime} ${TYPE_LABEL[form.recruitType]}`;

export const autoScheduleTitle = (days: RecruitDay[]) => {
  if (days.length === 0) return "정기 내전";
  if (days.length === 7) return "매일 정기 내전";
  return `${sortDays(days)
    .map((day) => DAY_LABEL[day])
    .join("·")}요일 정기 내전`;
};

// 자동으로 붙은 제목이면 비워 둬야 시간·요일을 바꿀 때 제목도 따라 바뀐다.
const withoutAutoTitle = <T extends RuleForm>(form: T, auto: string): T =>
  form.title === auto ? { ...form, title: "" } : form;

export const editRecruitForm = (detail: RecruitDetail, now: number): RecruitFormState => {
  const isMobasi = detail.startMode === "MOBASI";
  const form: RecruitFormState = {
    ...newRecruitForm(now),
    ...rulesOf(detail),
    recruitType: detail.recruitType,
    aramSize: detail.aramSize ?? 5,
    startMode: detail.startMode,
    ...(detail.startDate && {
      startDay: dayIndexOf(detail.startDate),
      startTime: timeOf(detail.startDate),
    }),
    ...(isMobasi && {
      closeDay: dayIndexOf(detail.closeDate),
      closeTime: timeOf(detail.closeDate),
    }),
  };
  return withoutAutoTitle(form, autoTitle(form));
};

export const scheduleForm = (schedule: RecruitSchedule | null): ScheduleFormState =>
  schedule
    ? withoutAutoTitle(
        { ...rulesOf(schedule), days: schedule.days, startTime: schedule.startTime },
        autoScheduleTitle(schedule.days)
      )
    : { ...EMPTY_RULES, days: [], startTime: DEFAULT_TIME };

// 화면은 분 단위라, 고치지 않은 시각은 원래 값을 그대로 보내야 초 차이로 "바뀐 것"이 되지 않는다.
const keepOriginal = (original: string | null | undefined, day: number, time: string) =>
  original && dayIndexOf(original) === day && timeOf(original) === time
    ? original
    : toIso(day, time);

export const startDateOf = (form: RecruitFormState, original: RecruitDetail | null) =>
  form.startMode === "TIME"
    ? keepOriginal(original?.startDate, form.startDay, form.startTime)
    : null;

export const closeDateOf = (form: RecruitFormState, original: RecruitDetail | null) =>
  form.startMode === "MOBASI" && form.closeDay !== null
    ? keepOriginal(
        original?.startMode === "MOBASI" ? original.closeDate : null,
        form.closeDay,
        form.closeTime
      )
    : null;

const textOrNull = (value: string) => value.trim() || null;

const conditionInput = ({ minTier, maxTier, prizeGiver, prizeItem }: RuleForm) => ({
  minTier,
  maxTier,
  prizeGiver: textOrNull(prizeGiver),
  prizeItem: textOrNull(prizeItem),
});

export const toRecruitInput = (
  form: RecruitFormState,
  original: RecruitDetail | null
): RecruitInput => {
  const isCustom = form.recruitType === "CUSTOM";
  return {
    ...conditionInput(form),
    title: textOrNull(form.title) ?? autoTitle(form),
    recruitType: form.recruitType,
    positionMode: isCustom ? form.positionMode : null,
    series: isCustom ? form.series : null,
    banPick: isCustom ? form.banPick : null,
    customSize: isCustom ? form.customSize : null,
    aramSize: form.recruitType === "ARAM" ? form.aramSize : null,
    startMode: form.startMode,
    startDate: startDateOf(form, original),
    closeDate: closeDateOf(form, original),
  };
};

export const toScheduleInput = (form: ScheduleFormState): RecruitScheduleInput => ({
  ...conditionInput(form),
  title: textOrNull(form.title) ?? autoScheduleTitle(form.days),
  positionMode: form.positionMode,
  series: form.series,
  banPick: form.banPick,
  customSize: form.customSize,
  days: sortDays(form.days),
  startTime: form.startTime,
});

export const recruitTimeError = (
  form: RecruitFormState,
  original: RecruitDetail | null,
  now: number
): string | null => {
  const isPast = (iso: string | null, unchanged: string | null | undefined) =>
    iso !== null && iso !== unchanged && new Date(iso).getTime() <= now;
  const startDate = startDateOf(form, original);
  if (
    startDate !== null &&
    startDate !== original?.startDate &&
    form.startDay >= todayIndex(now) + RECRUIT_START_DATE_DAYS
  ) {
    return `시작 시간은 오늘부터 ${RECRUIT_START_DATE_DAYS}일 안에서 골라 주세요.`;
  }
  if (isPast(startDate, original?.startDate)) {
    return "시작 시간이 이미 지났어요. 다른 시간을 골라 주세요.";
  }
  if (isPast(closeDateOf(form, original), original?.closeDate)) {
    return "종료 시간이 이미 지났어요. 다른 시간을 골라 주세요.";
  }
  return null;
};
