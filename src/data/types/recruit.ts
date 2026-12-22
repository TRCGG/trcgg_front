import type { LanePosition } from "@/data/types/h2h";

// 백엔드 src/types/recruit.ts와 1:1 대응. 날짜는 JSON을 거치며 문자열이 된다.

export const RECRUIT_TIERS = [
  "IRON",
  "BRONZE",
  "SILVER",
  "GOLD",
  "PLATINUM",
  "EMERALD",
  "DIAMOND",
  "MASTER",
  "GRANDMASTER",
  "CHALLENGER",
] as const;
export const RECRUIT_LANES = ["TOP", "JUG", "MID", "ADC", "SUP"] as const;
export const RECRUIT_DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] as const;

export type RecruitType = "CUSTOM" | "FLEX" | "ARAM";
export type RecruitPositionMode = "LANE" | "FREE" | "AUTO";
export type RecruitSeries = "ONE" | "TWO" | "BO3" | "BO5";
export type RecruitBanPick = "NORMAL" | "FEARLESS";
export type RecruitStartMode = "TIME" | "MOBASI";
export type RecruitStatus = "OPEN" | "CONFIRMED" | "ENDED";
export type RecruitTier = (typeof RECRUIT_TIERS)[number];
export type RecruitDay = (typeof RECRUIT_DAYS)[number];

export const RECRUIT_TITLE_MAX = 30;
export const RECRUIT_PRIZE_GIVER_MAX = 20;
export const RECRUIT_PRIZE_ITEM_MAX = 30;
export const RECRUIT_CANCEL_REASON_MAX = 50;
export const RECRUIT_START_DATE_DAYS = 14;
export const RECRUIT_CLOSE_DATE_DAYS = 3;
export const RECRUIT_LANE_CAPACITY = 2;
export const RECRUIT_WAIT_CAPACITY = 10;

export interface RecruitResponse<T> {
  status: string;
  message: string;
  data: T;
}

export interface RecruitMember {
  memberId: string;
  displayName: string;
}

export interface RecruitTimeConflict {
  recruitId: number;
  title: string;
  startDate: string;
}

export interface RecruitCondition {
  minTier: RecruitTier | null;
  maxTier: RecruitTier | null;
}

export interface RecruitPrize {
  giver: string | null;
  item: string | null;
}

/** 목록·상세가 함께 싣는 모집 규칙 */
export interface RecruitRules {
  recruitType: RecruitType;
  positionMode: RecruitPositionMode | null;
  series: RecruitSeries | null;
  banPick: RecruitBanPick | null;
  aramSize: number | null;
  customSize: number | null;
  condition: RecruitCondition;
  prize: RecruitPrize | null;
}

interface RecruitBase extends RecruitRules {
  id: number;
  title: string;
  /** 정기 내전이 올린 글이면 그 정기 내전 id */
  scheduleId: number | null;
  startMode: RecruitStartMode;
  startDate: string | null;
  closeDate: string;
  isClosed: boolean;
  status: RecruitStatus;
  confirmDate: string | null;
  endMatchId: string | null;
}

export type RecruitApplyBlock =
  | "riot-link-required"
  | "recruit-tier-not-eligible"
  | "recruit-time-conflict"
  | "recruit-full";

export interface RecruitListItem extends RecruitBase {
  /** 대기까지 합친 인원 */
  entryCount: number;
  waitCount: number;
  fullTeamCount: number;
  /** 팀 하나의 정원. 20·40명 내전의 전체 정원은 customSize다. */
  capacity: number;
  /** teamNo가 null이면 대기 */
  myEntry: { teamNo: number | null; lane: LanePosition | null } | null;
  myTimeConflicts: RecruitTimeConflict[];
  applyBlock: RecruitApplyBlock | null;
}

export interface RecruitEntry extends RecruitMember {
  entryId: number;
  order: number;
  avatarUrl: string | null;
  riotName: string | null;
  riotTag: string | null;
  soloTier: string | null;
  soloDivision: string | null;
  lane: LanePosition | null;
  mainPosition: string | null;
  applyDate: string;
  isMe: boolean;
  timeConflicts: RecruitTimeConflict[];
}

/** 백엔드의 팀은 한 경기에 들어가는 10명 묶음이다. 두 진영으로는 나누지 않는다. */
export interface RecruitTeam {
  teamNo: number;
  isFull: boolean;
  entries: RecruitEntry[];
}

export interface RecruitCancel extends RecruitMember {
  lane: LanePosition | null;
  teamNo: number | null;
  reason: string;
  /** null이면 본인 취소 */
  cancelledBy: RecruitMember | null;
  cancelDate: string;
}

export type RecruitLockedField =
  | "recruitType"
  | "positionMode"
  | "aramSize"
  | "customSize"
  | "minTier"
  | "maxTier";

export interface RecruitDetail extends RecruitBase {
  createdBy: RecruitMember;
  teams: RecruitTeam[];
  /** null이면 대기 칸이 아직 안 열린 것 */
  wait: { entries: RecruitEntry[] } | null;
  cancels: RecruitCancel[];
  me: {
    entry: {
      entryId: number;
      order: number;
      teamNo: number | null;
      lane: LanePosition | null;
    } | null;
    /** 주최자이거나 운영진. 수정·삭제 권한이다. */
    canEdit: boolean;
    canCancelOthers: boolean;
  };
  lockedFields: RecruitLockedField[];
}

export interface RecruitEntryCard {
  memberId: string;
  riotName: string | null;
  riotTag: string | null;
  soloTier: string | null;
  soloDivision: string | null;
  games: number;
  mostPicks: { champName: string | null; champNameEng: string | null; games: number }[];
}

export type RecruitLogType =
  | "CREATE"
  | "SCHEDULE_POST"
  | "UPDATE"
  | "APPLY"
  | "CANCEL"
  | "LANE_CHANGE"
  | "PROMOTE"
  | "CONFIRM"
  | "REOPEN"
  | "END"
  | "CLOSE";

export interface RecruitLog {
  type: RecruitLogType;
  /** null이면 서버가 한 일 */
  actor: RecruitMember | null;
  target: RecruitMember | null;
  detail: Record<string, unknown> | null;
  createDate: string;
}

export interface RecruitInput {
  title: string;
  recruitType: RecruitType;
  positionMode: RecruitPositionMode | null;
  series: RecruitSeries | null;
  banPick: RecruitBanPick | null;
  aramSize: number | null;
  customSize: number | null;
  startMode: RecruitStartMode;
  startDate: string | null;
  closeDate: string | null;
  minTier: RecruitTier | null;
  maxTier: RecruitTier | null;
  prizeGiver: string | null;
  prizeItem: string | null;
}

export interface RecruitSchedule {
  id: number;
  title: string;
  positionMode: RecruitPositionMode;
  series: RecruitSeries;
  banPick: RecruitBanPick;
  customSize: number;
  days: RecruitDay[];
  /** KST HH:mm */
  startTime: string;
  condition: RecruitCondition;
  prize: RecruitPrize | null;
  isActive: boolean;
  createdBy: RecruitMember;
  nextPostDate: string | null;
  nextStartDate: string | null;
}

export interface RecruitScheduleInput {
  title: string;
  positionMode: RecruitPositionMode;
  series: RecruitSeries;
  banPick: RecruitBanPick;
  customSize: number;
  days: RecruitDay[];
  startTime: string;
  minTier: RecruitTier | null;
  maxTier: RecruitTier | null;
  prizeGiver: string | null;
  prizeItem: string | null;
}
