import Link from "next/link";
import SkeletonBar from "@/components/ui/SkeletonBar";
import RiotLogo from "@/components/ui/RiotLogo";
import { RIOT_LINK_PATH } from "@/features/mypage/riotLink/riotLinkPath";

export type RankTier =
  | "IRON"
  | "BRONZE"
  | "SILVER"
  | "GOLD"
  | "PLATINUM"
  | "EMERALD"
  | "DIAMOND"
  | "MASTER"
  | "GRANDMASTER"
  | "CHALLENGER";

export interface SoloRank {
  tier: RankTier;
  /** 마스터 이상은 단계가 없다 */
  division?: "I" | "II" | "III" | "IV";
  lp?: number;
}

export interface SoloRankInfo {
  /** 이번 시즌 배치 전이면 null */
  current: SoloRank | null;
  peak: SoloRank | null;
  peakSeason?: string;
}

export type SoloRankState =
  | { status: "loading" }
  | { status: "linked"; rank: SoloRankInfo }
  /** 연동은 됐지만 아직 보여 줄 티어가 없다 */
  | { status: "pending"; message: string }
  /** 보는 사람이 아직 연동 전이라 연동을 권한다 */
  | { status: "invite" }
  | { status: "none" };

export const TIER_LABEL: Record<RankTier, string> = {
  IRON: "아이언",
  BRONZE: "브론즈",
  SILVER: "실버",
  GOLD: "골드",
  PLATINUM: "플래티넘",
  EMERALD: "에메랄드",
  DIAMOND: "다이아몬드",
  MASTER: "마스터",
  GRANDMASTER: "그랜드마스터",
  CHALLENGER: "챌린저",
};

// DDragon에는 랭크 엠블럼이 없어 Community Dragon(라이엇 클라이언트 에셋 미러)에서 받는다.
const CDRAGON_IMAGES =
  "https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-static-assets/global/default/images";
const emblemUrl = (tier: RankTier) =>
  `${CDRAGON_IMAGES}/ranked-emblem/emblem-${tier.toLowerCase()}.png`;
const UNRANKED_CREST = `${CDRAGON_IMAGES}/ranked-mini-crests/unranked.svg`;

/**
 * 엠블럼 원본은 1280×720 캔버스 가운데에 작게 그려져 있어, 날개가 가장 넓은 챌린저까지 들어가는
 * 영역(x 470~810, y 200~470)만 잘라 보여 준다. 모든 티어가 같은 배율이라 크기가 맞는다.
 */
const EMBLEM_CROP = {
  lg: {
    box: "h-[57px] w-[72px]",
    img: "-left-[99px] -top-[43px] w-[271px]",
    crest: "w-[38px]",
  },
  sm: {
    box: "h-[19px] w-6",
    img: "-left-[33px] -top-[14px] w-[90px]",
    crest: "w-[14px]",
  },
} as const;

export const TierEmblem = ({
  tier,
  size,
}: {
  tier: RankTier | null;
  size: keyof typeof EMBLEM_CROP;
}) => {
  const crop = EMBLEM_CROP[size];
  if (!tier) {
    return (
      <span className={`grid shrink-0 place-items-center ${crop.box}`}>
        {/* 외부 CDN 이미지라 정적 배포에서도 그대로 받는다. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={UNRANKED_CREST} alt="" className={`h-auto opacity-60 ${crop.crest}`} />
      </span>
    );
  }
  return (
    <span className={`relative block shrink-0 overflow-hidden ${crop.box}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={emblemUrl(tier)} alt="" className={`absolute h-auto max-w-none ${crop.img}`} />
    </span>
  );
};

const tierName = (rank: SoloRank | null) => {
  if (!rank) return "언랭크";
  return rank.division ? `${TIER_LABEL[rank.tier]} ${rank.division}` : TIER_LABEL[rank.tier];
};

const Lp = ({ rank, className }: { rank: SoloRank | null; className: string }) =>
  rank?.lp !== undefined ? (
    <span className={`tabular-nums text-landing-body ${className}`}>
      {rank.lp.toLocaleString("ko-KR")} LP
    </span>
  ) : null;

const LinkedRank = ({ rank }: { rank: SoloRankInfo }) => (
  <>
    <div className="flex items-center gap-3 px-4 pb-3 pt-4 md:px-[22px] md:pb-3.5 md:pt-[18px]">
      <TierEmblem tier={rank.current?.tier ?? null} size="lg" />
      <div className="min-w-0 flex-1">
        <div className="text-[13px] text-primary2">솔로랭크</div>
        <div className="mt-[3px] flex items-baseline gap-2">
          <span className="truncate text-lg font-bold text-surface-heading">
            {tierName(rank.current)}
          </span>
          {rank.current ? (
            <Lp rank={rank.current} className="text-sm" />
          ) : (
            <span className="text-sm text-surface-muted">배치 전</span>
          )}
        </div>
      </div>
    </div>
    <div className="mx-4 border-t border-surface-rowLine md:mx-[22px]" />
    <div className="flex items-center gap-2.5 px-4 pb-3 pt-2.5 md:px-[22px] md:pb-4 md:pt-3.5">
      <span className="shrink-0 text-[13px] text-primary2">역대 최고</span>
      <span className="ml-1">
        <TierEmblem tier={rank.peak?.tier ?? null} size="sm" />
      </span>
      <span className="truncate text-sm font-bold text-landing-headingSm">
        {tierName(rank.peak)}
      </span>
      <Lp rank={rank.peak} className="shrink-0 text-[13px]" />
      {rank.peakSeason && (
        <span className="ml-auto shrink-0 text-[13px] text-primary2">{rank.peakSeason}</span>
      )}
    </div>
  </>
);

const RiotBadge = ({ muted }: { muted: boolean }) => (
  <span className="grid h-[57px] w-[72px] shrink-0 place-items-center">
    <span
      className={`grid h-12 w-12 place-items-center rounded-xl ${
        muted
          ? "border border-surface-chipBorder bg-surface-chip"
          : "bg-surface-riotRed shadow-[0_8px_20px_-8px_theme(colors.surface.riotRed/0.8)]"
      }`}
    >
      <RiotLogo size={24} className={muted ? "fill-surface-muted" : "fill-surface-riotOffWhite"} />
    </span>
  </span>
);

const LinkCta = () => (
  <div className="flex items-start gap-3 p-4 md:px-[22px] md:py-[18px]">
    <RiotBadge muted={false} />
    <div className="min-w-0 flex-1">
      <div className="text-[17px] font-bold text-surface-heading">라이엇 계정을 연동해 보세요</div>
      <p className="mt-1 text-[13px] leading-snug text-surface-muted">
        연동하면 내 전적 페이지에 현 시즌 티어와 역대 최고 티어가 표시돼요.
      </p>
      <Link href={RIOT_LINK_PATH}>
        <a className="group mt-3 inline-flex h-10 items-center gap-1.5 rounded-xl px-4 bg-surface-accent text-sm font-semibold text-white shadow-[0_8px_22px_-8px_theme(colors.surface.accent/0.8)] transition-[background-color,transform] hover:bg-surface-accentHover active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueText">
          라이엇 계정 연동하기
          <svg
            aria-hidden="true"
            width={14}
            height={14}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
          >
            <path d="M9 6l6 6-6 6" />
          </svg>
        </a>
      </Link>
    </div>
  </div>
);

const NoRank = ({ title, message }: { title: string; message: string }) => (
  <>
    <div className="flex items-center gap-3 px-4 pb-3 pt-4 md:px-[22px] md:pb-3.5 md:pt-[18px]">
      <RiotBadge muted />
      <div className="min-w-0 flex-1">
        <div className="mb-[3px] text-[13px] text-primary2">솔로랭크</div>
        <div className="truncate text-[17px] font-bold text-primary1">{title}</div>
      </div>
    </div>
    <div className="mx-4 border-t border-surface-rowLine md:mx-[22px]" />
    <p className="px-4 pb-3 pt-2.5 text-[13px] leading-snug text-surface-muted md:px-[22px] md:pb-4 md:pt-3.5">
      {message}
    </p>
  </>
);

const RankSkeleton = () => (
  <div aria-busy="true" className="flex min-h-[124px] items-center gap-3 px-4 md:px-[22px]">
    <SkeletonBar className="h-[57px] w-[72px] shrink-0 rounded-xl" />
    <div className="flex flex-1 flex-col gap-2">
      <SkeletonBar className="h-3 w-14" />
      <SkeletonBar className="h-5 w-32" />
    </div>
  </div>
);

/** 프로필 오른쪽 솔로랭크 상자. 티어가 없으면 상태에 맞는 안내로 바뀐다. */
const SoloRankPanel = ({ state }: { state: SoloRankState }) => (
  <aside
    aria-label="솔로랭크"
    className="relative isolate flex flex-col justify-center overflow-hidden rounded-2xl border border-surface-cardBorder bg-surface-card"
  >
    {state.status === "invite" && (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(120%_100%_at_0%_0%,theme(colors.surface.riotRed/0.1),transparent_55%)]"
      />
    )}
    {state.status === "loading" && <RankSkeleton />}
    {state.status === "linked" && <LinkedRank rank={state.rank} />}
    {state.status === "invite" && <LinkCta />}
    {state.status === "pending" && <NoRank title="티어 준비 중" message={state.message} />}
    {state.status === "none" && (
      <NoRank title="솔로랭크 정보 없음" message="라이엇 계정을 연동한 소환사만 티어가 표시돼요." />
    )}
  </aside>
);

export default SoloRankPanel;
