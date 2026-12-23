import type { LanePosition } from "@/data/types/h2h";
import {
  RECRUIT_TIERS,
  RecruitApplyBlock,
  RecruitBanPick,
  RecruitCondition,
  RecruitListItem,
  RecruitPositionMode,
  RecruitPrize,
  RecruitRules,
  RecruitSeries,
  RecruitTier,
  RecruitType,
} from "@/data/types/recruit";
import { positionLabel } from "@/features/competition/competitionMeta";
import { TIER_LABEL } from "@/features/matchHistory/SoloRankPanel";

export const TYPE_LABEL: Record<RecruitType, string> = {
  CUSTOM: "내전",
  FLEX: "자랭",
  ARAM: "칼바람",
};

export const POSITION_MODE_LABEL: Record<RecruitPositionMode, string> = {
  LANE: "포지션 선택",
  FREE: "포지션 자유",
  AUTO: "자동 배정",
};

export const SERIES_LABEL: Record<RecruitSeries, string> = {
  ONE: "단판",
  TWO: "2판",
  BO3: "3판 2선",
  BO5: "5판 3선",
};

export const BAN_PICK_LABEL: Record<RecruitBanPick, string> = {
  NORMAL: "일반",
  FEARLESS: "피어리스",
};

export const isRecruitTier = (tier: string | null): tier is RecruitTier =>
  RECRUIT_TIERS.some((t) => t === tier);

export const typeLabel = (r: { recruitType: RecruitType; scheduleId: number | null }) =>
  r.scheduleId === null ? TYPE_LABEL[r.recruitType] : `정기 ${TYPE_LABEL[r.recruitType]}`;

export const aramSizeLabel = (size: number | null) => (size === 10 ? "10인 내전" : "5인큐");

/** 에메랄드 ~ 마스터 / 골드 이상 / 다이아몬드 이하. 조건이 없으면 null */
export const conditionLabel = ({ minTier, maxTier }: RecruitCondition): string | null => {
  if (minTier && maxTier) {
    return minTier === maxTier
      ? TIER_LABEL[minTier]
      : `${TIER_LABEL[minTier]} ~ ${TIER_LABEL[maxTier]}`;
  }
  if (minTier) return `${TIER_LABEL[minTier]} 이상`;
  return maxTier ? `${TIER_LABEL[maxTier]} 이하` : null;
};

export const totalCapacity = (r: Pick<RecruitRules, "recruitType" | "customSize" | "aramSize">) => {
  if (r.recruitType === "CUSTOM") return r.customSize ?? 10;
  return r.recruitType === "ARAM" ? (r.aramSize ?? 5) : 5;
};

/** 경기 방식과 인원. 티어 조건과 상품은 화면마다 다르게 보여 줘 넣지 않는다. */
export const formatLabels = (
  r: Pick<
    RecruitRules,
    "recruitType" | "positionMode" | "series" | "banPick" | "aramSize" | "customSize"
  >
): string[] => {
  if (r.recruitType === "FLEX") return ["5인큐"];
  if (r.recruitType === "ARAM") return [aramSizeLabel(r.aramSize)];
  return [
    r.positionMode && POSITION_MODE_LABEL[r.positionMode],
    `${r.customSize ?? 10}명`,
    r.series && SERIES_LABEL[r.series],
    r.banPick && BAN_PICK_LABEL[r.banPick],
  ].filter((v): v is string => !!v);
};

export const prizeTitle = (recruitType: RecruitType) =>
  recruitType === "CUSTOM" ? "상품 내전" : "상품 모집";

export const prizeText = ({ item, giver }: RecruitPrize) => ({
  item: item ?? "상품 있음",
  giver: giver ? `${giver} 님이 걸었어요` : null,
});

/** 백엔드의 팀은 진영이 아니라 10명 묶음이라 팀 번호는 보여 주지 않는다. */
export const seatLabel = (seat: { teamNo: number | null; lane: LanePosition | null }) => {
  const lane = seat.lane && positionLabel(seat.lane);
  if (seat.teamNo === null) return lane ? `대기 · ${lane}` : "대기";
  return lane ?? "참가";
};

/** 목록에 바로 보여 줄 짧은 이유. 자세한 말은 applyBlockReason */
export const APPLY_BLOCK_LABEL: Record<RecruitApplyBlock, string> = {
  "riot-link-required": "라이엇 연동 필요",
  "recruit-tier-not-eligible": "티어 조건 안 맞음",
  "recruit-time-conflict": "시간 겹침",
  "recruit-full": "자리 없음",
};

export const applyBlockReason = (
  item: Pick<RecruitListItem, "applyBlock" | "condition">
): string | null => {
  switch (item.applyBlock) {
    case "riot-link-required":
      return "라이엇 계정을 연동해야 신청할 수 있어요";
    case "recruit-tier-not-eligible":
      return `솔로랭크 ${conditionLabel(item.condition)}만 신청할 수 있어요`;
    case "recruit-time-conflict":
      return "신청한 다른 모집과 시작 시간이 2시간 안으로 겹쳐요";
    case "recruit-full":
      return "자리가 다 찼어요";
    default:
      return null;
  }
};
