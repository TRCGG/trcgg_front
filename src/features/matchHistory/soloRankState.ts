import { RiotRankView } from "@/data/types/record";
import { RiotLinkView } from "@/data/types/me";
import { RankTier, SoloRank, SoloRankInfo, SoloRankState } from "./SoloRankPanel";

const TIERS: readonly RankTier[] = [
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
];
const DIVISIONS = ["I", "II", "III", "IV"] as const;
type Division = (typeof DIVISIONS)[number];

const toTier = (value: string | null): RankTier | null => {
  const upper = value?.toUpperCase();
  return TIERS.find((tier) => tier === upper) ?? null;
};

const toDivision = (value: string | null): Division | undefined =>
  DIVISIONS.find((division) => division === value);

const currentRank = (rank: RiotRankView): SoloRank | null => {
  const tier = toTier(rank.soloTier);
  if (!tier) return null;
  return { tier, division: toDivision(rank.soloDivision), lp: rank.soloLp ?? undefined };
};

// 최고 티어는 LP·단계 없이 내려오고, 달성 시점은 연도만 보여 준다.
const peakRank = (rank: RiotRankView): Pick<SoloRankInfo, "peak" | "peakSeason"> => {
  const tier = toTier(rank.peakTier);
  if (!tier) return { peak: null };
  const year = rank.peakAchievedDate ? new Date(rank.peakAchievedDate).getFullYear() : NaN;
  return { peak: { tier }, peakSeason: Number.isNaN(year) ? undefined : `${year}년` };
};

const sameRiotId = (link: RiotLinkView, riotName: string, riotTag: string) =>
  link.riotName.toLowerCase() === riotName.toLowerCase() &&
  link.riotTag.toLowerCase() === riotTag.toLowerCase();

interface Params {
  rank: RiotRankView | null;
  riotName: string;
  riotTag: string;
  /** 로그인 안 했거나 아직 프로필을 못 받았으면 undefined */
  viewerLink: RiotLinkView | null | undefined;
}

export const toSoloRankState = ({ rank, riotName, riotTag, viewerLink }: Params): SoloRankState => {
  if (rank) {
    if (!rank.rankUpdateDate) {
      return {
        status: "pending",
        message: "라이엇에서 티어를 아직 못 받아 왔어요. 매일 오전 8시에 다시 가져와요.",
      };
    }
    return { status: "linked", rank: { current: currentRank(rank), ...peakRank(rank) } };
  }
  if (viewerLink && sameRiotId(viewerLink, riotName, riotTag)) {
    // 백엔드는 연동 뒤 그 계정으로 리플이 올라와야 같은 사람으로 보고 티어를 싣는다.
    return {
      status: "pending",
      message: "연동한 계정으로 내전 기록이 1판 이상 올라오면 티어가 표시돼요.",
    };
  }
  if (viewerLink === null) return { status: "invite" };
  return { status: "none" };
};
