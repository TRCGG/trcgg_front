import type { LanePosition } from "@/data/types/h2h";
import {
  RecruitBanPick,
  RecruitLog,
  RecruitLogType,
  RecruitPositionMode,
  RecruitSeries,
  RecruitType,
} from "@/data/types/recruit";
import { TIER_LABEL } from "@/features/matchHistory/SoloRankPanel";
import { positionLabel } from "@/features/competition/competitionMeta";
import {
  aramSizeLabel,
  BAN_PICK_LABEL,
  isRecruitTier,
  POSITION_MODE_LABEL,
  seatLabel,
  SERIES_LABEL,
  TYPE_LABEL,
} from "./recruitMeta";
import { dateTimeLabel } from "./recruitTime";

export const LOG_LABEL: Record<RecruitLogType, string> = {
  CREATE: "모집 생성",
  SCHEDULE_POST: "게시",
  UPDATE: "규칙 수정",
  APPLY: "신청",
  CANCEL: "참가 취소",
  LANE_CHANGE: "라인 변경",
  PROMOTE: "승격",
  CONFIRM: "모집 확정",
  REOPEN: "다시 모집",
  END: "종료",
  CLOSE: "종료",
};

type FieldFormat = [label: string, format: (value: unknown) => string];

const asText = (value: unknown) => String(value);
const asTier = (value: unknown) => {
  const tier = asText(value);
  return isRecruitTier(tier) ? TIER_LABEL[tier] : tier;
};
const asDate = (value: unknown) => dateTimeLabel(asText(value));

const FIELD: Record<string, FieldFormat> = {
  title: ["제목", asText],
  recruitType: ["유형", (v) => TYPE_LABEL[v as RecruitType] ?? asText(v)],
  positionMode: ["포지션", (v) => POSITION_MODE_LABEL[v as RecruitPositionMode] ?? asText(v)],
  series: ["판수", (v) => SERIES_LABEL[v as RecruitSeries] ?? asText(v)],
  banPick: ["밴픽", (v) => BAN_PICK_LABEL[v as RecruitBanPick] ?? asText(v)],
  aramSize: ["인원", (v) => aramSizeLabel(Number(v))],
  customSize: ["인원", (v) => `${asText(v)}명`],
  startMode: ["시작 방식", (v) => (v === "MOBASI" ? "모바시" : "시간 정하기")],
  startDate: ["시작 시간", asDate],
  closeDate: ["종료 시간", asDate],
  minTier: ["최소 티어", asTier],
  maxTier: ["최대 티어", asTier],
  prizeGiver: ["상품 건 사람", asText],
  prizeItem: ["상품", asText],
};

const isEmpty = (value: unknown) => value === null || value === undefined || value === "";

const changeText = (detail: RecruitLog["detail"]) => {
  const changes = (detail?.changes ?? {}) as Record<string, { from: unknown; to: unknown }>;
  return Object.entries(changes)
    .filter(([key]) => key in FIELD)
    .map(([key, { from, to }]) => {
      const [label, format] = FIELD[key];
      const show = (value: unknown) => (isEmpty(value) ? "없음" : format(value));
      return `${label} ${show(from)} → ${show(to)}`;
    })
    .join(" · ");
};

const seatOf = (detail: RecruitLog["detail"]) =>
  seatLabel({
    teamNo: (detail?.teamNo ?? null) as number | null,
    lane: (detail?.lane ?? null) as LanePosition | null,
  });

const laneOf = (value: unknown) => positionLabel((value ?? null) as LanePosition | null);

export const logText = ({ type, actor, target, detail }: RecruitLog): string => {
  switch (type) {
    case "CREATE":
      return "모집을 올렸어요";
    case "SCHEDULE_POST":
      return "정기 내전 스케줄로 모집을 올렸어요";
    case "UPDATE":
      return changeText(detail) || "규칙을 바꿨어요";
    case "APPLY":
      return seatOf(detail);
    case "CANCEL": {
      const byOther = target && actor && target.memberId !== actor.memberId;
      const seat = byOther ? `${target.displayName} 님 · ${seatOf(detail)}` : seatOf(detail);
      return isEmpty(detail?.reason) ? seat : `${seat} · “${asText(detail?.reason)}”`;
    }
    case "LANE_CHANGE":
      return `${laneOf(detail?.from)} → ${laneOf(detail?.to)}`;
    case "PROMOTE":
      return `${target?.displayName ?? "대기자"} 님이 대기에서 참가로 올라갔어요`;
    case "CONFIRM":
      return "정원이 다 차서 확정됐어요";
    case "REOPEN":
      return "빈자리가 생겨 다시 모집해요";
    case "END":
      return "리플레이가 올라와서 종료됐어요";
    case "CLOSE":
      return "종료 시각이 지나서 종료됐어요";
    default:
      return "";
  }
};
