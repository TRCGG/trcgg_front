import { FrequentOpponent } from "@/data/types/h2h";
import LoadError from "@/components/ui/LoadError";
import SkeletonBar from "@/components/ui/SkeletonBar";
import SectionCard from "./SectionCard";
import OpponentSearchInput from "./OpponentSearchInput";
import FrequentOpponentCardLarge from "./FrequentOpponentCardLarge";

interface Selected {
  riotName: string;
  riotNameTag?: string;
}

interface Props {
  frequent: FrequentOpponent[];
  isLoadingFrequent: boolean;
  /** 자주 만난 상대를 받지 못했을 때만 넘긴다. */
  onRetryFrequent?: () => void;
  guildId?: string;
  meName: string;
  meTag?: string;
  onSelect: (opponent: Selected) => void;
}

type FrequentContentProps = Pick<
  Props,
  "frequent" | "isLoadingFrequent" | "onRetryFrequent" | "onSelect"
>;

const SKELETON_CARDS = [0, 1, 2, 3, 4, 5];

const FrequentContent = ({
  frequent,
  isLoadingFrequent,
  onRetryFrequent,
  onSelect,
}: FrequentContentProps) => {
  if (isLoadingFrequent) {
    return (
      <div
        aria-busy="true"
        aria-label="자주 만난 상대 불러오는 중"
        className="grid grid-cols-[repeat(auto-fill,_minmax(260px,_1fr))] gap-2"
      >
        {SKELETON_CARDS.map((i) => (
          <div
            key={i}
            className="flex items-center gap-3 rounded-lg border border-surface-rowLine bg-surface-rowHover p-3"
          >
            <SkeletonBar className="h-11 w-11 shrink-0 rounded-lg" />
            <div className="flex flex-1 flex-col gap-1.5">
              <SkeletonBar className="h-3.5 w-28" />
              <SkeletonBar className="h-3 w-36" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (onRetryFrequent) {
    return <LoadError message="자주 만난 상대를 불러오지 못했습니다." onRetry={onRetryFrequent} />;
  }
  if (frequent.length === 0) {
    return (
      <p className="py-8 text-center text-[13px] text-surface-muted">아직 맞붙은 길드원이 없어요</p>
    );
  }
  return (
    <div className="grid grid-cols-[repeat(auto-fill,_minmax(260px,_1fr))] gap-2">
      {frequent.map((o) => (
        <FrequentOpponentCardLarge key={o.puuid} opponent={o} onSelect={onSelect} />
      ))}
    </div>
  );
};

const H2HEmptyState = ({
  frequent,
  isLoadingFrequent,
  onRetryFrequent,
  guildId,
  meName,
  meTag,
  onSelect,
}: Props) => (
  <div className="flex flex-col gap-3">
    <div className="flex justify-end">
      <div className="min-w-[280px] flex-[0_1_360px]">
        <OpponentSearchInput
          guildId={guildId}
          meName={meName}
          meTag={meTag}
          placeholder="맞상대 검색 (예: 구마유시#T1)"
          onSelect={onSelect}
        />
      </div>
    </div>

    <div className="flex items-center justify-center gap-5 rounded-xl border border-surface-cardBorder bg-surface-card px-6 py-7 text-center">
      <span
        aria-hidden="true"
        className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-surface-accentBorder bg-surface-accentBg text-blueText"
      >
        <svg
          width={24}
          height={24}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14.5 17.5 3 6V3h3l11.5 11.5" />
          <path d="m13 19 6-6M16 16l4 4M19 21l2-2" />
          <path d="M14.5 6.5 18 3h3v3l-3.5 3.5" />
          <path d="m5 14 4 4M7 17l-3 3M3 19l2 2" />
        </svg>
      </span>
      <div className="max-w-[520px] text-left">
        <div className="text-base font-semibold text-surface-heading">
          누구와의 기록이 궁금한가요?
        </div>
        <p className="mt-1.5 text-[13px] leading-relaxed text-surface-muted">
          맞붙은 경기는 지표·라인·챔피언 매치업을 나란히 비교하고, 같은 팀이었던 경기는 함께한
          성적을 모아 보여 드려요.
        </p>
        <p className="mt-1 text-[13px] leading-relaxed text-surface-subtle">
          검색창에서 길드원을 찾거나, 아래 자주 만난 상대를 눌러 보세요.
        </p>
      </div>
    </div>

    <SectionCard
      title="자주 만난 상대"
      rightSlot={<span className="text-xs text-surface-muted">맞붙은 횟수 순</span>}
    >
      <div className="p-3">
        <FrequentContent
          frequent={frequent}
          isLoadingFrequent={isLoadingFrequent}
          onRetryFrequent={onRetryFrequent}
          onSelect={onSelect}
        />
      </div>
    </SectionCard>
  </div>
);

export default H2HEmptyState;
