import { useRouter } from "next/navigation";
import { SynergyStats } from "@/data/types/record";
import { useState, useMemo, useRef, useEffect } from "react";
import { getWinRateColor } from "@/utils/statColors";
import { MORE_BUTTON_CLASS } from "./recordStyles";
import SortToggle, { SortOrder } from "./SortToggle";

type SortType = "winRate" | "gameCount";

const INITIAL_COUNT = 5;
const MAX_COUNT = 10;

/** 팀워크 정렬 상태. 토글은 카드 제목 줄에, 목록은 카드 본문에 있어 상태를 위로 올린다. */
export const useTeamworkSort = () => {
  const [sortType, setSortType] = useState<SortType>("gameCount");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");

  // 같은 기준을 다시 누르면 방향을 뒤집고, 다른 기준을 누르면 내림차순부터 본다.
  const handleSort = (type: SortType) => {
    if (type === sortType) {
      setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortType(type);
      setSortOrder("desc");
    }
  };

  return { sortType, sortOrder, handleSort };
};

type TeamworkSort = ReturnType<typeof useTeamworkSort>;

const SORT_OPTIONS: { type: SortType; label: string }[] = [
  { type: "gameCount", label: "판수순" },
  { type: "winRate", label: "승률순" },
];

export const TeamworkSortToggle = ({ sortType, sortOrder, handleSort }: TeamworkSort) => (
  <SortToggle
    label="팀워크 정렬"
    options={SORT_OPTIONS}
    sortType={sortType}
    sortOrder={sortOrder}
    onSort={handleSort}
  />
);

interface Props {
  synergyData: SynergyStats[];
  sortType: SortType;
  sortOrder: SortOrder;
}

const TeamworkStats = ({ synergyData, sortType, sortOrder }: Props) => {
  const router = useRouter();
  const [displayCount, setDisplayCount] = useState(INITIAL_COUNT);

  useEffect(() => {
    setDisplayCount(INITIAL_COUNT);
  }, [sortType]);

  const handleClick = (riotName: string, riotTag: string) => {
    router.push(`/summoners/${encodeURIComponent(riotName)}/${encodeURIComponent(riotTag)}`);
  };

  const sortedData = useMemo(() => {
    const sorted = [...synergyData];
    const multiplier = sortOrder === "asc" ? -1 : 1;
    if (sortType === "winRate") {
      sorted.sort((a, b) => multiplier * (parseFloat(b.winRate) - parseFloat(a.winRate)));
    } else {
      sorted.sort((a, b) => multiplier * (b.totalCount - a.totalCount));
    }
    return sorted;
  }, [synergyData, sortType, sortOrder]);

  const displayedData = sortedData.slice(0, displayCount);
  const hasMore = sortedData.length > displayCount && displayCount < MAX_COUNT;

  const prevCountRef = useRef(displayedData.length);
  const prevCount = prevCountRef.current;
  useEffect(() => {
    prevCountRef.current = displayedData.length;
  }, [displayedData.length]);

  return (
    <div className="flex w-full min-w-0 flex-col">
      {displayedData.map((synergy, i) => {
        const isNew = i >= prevCount;
        return (
          <button
            key={`${synergy.riotName}-${synergy.riotNameTag}`}
            type="button"
            onClick={() => handleClick(synergy.riotName, synergy.riotNameTag)}
            style={isNew ? { animationDelay: `${(i - prevCount) * 60}ms` } : undefined}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-surface-rowHover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blueText ${
              isNew ? "motion-safe:animate-fadeUp" : ""
            }`}
          >
            <div className="w-4 shrink-0 text-center text-xs font-semibold tabular-nums text-surface-muted">
              {i + 1}
            </div>

            <div className="min-w-0 flex-1">
              <div className="truncate text-sm">
                <span className="text-primary1">{synergy.riotName}</span>
                <span className="text-xs text-surface-muted"> #{synergy.riotNameTag}</span>
              </div>
              <div className="mt-0.5 text-[11.5px] tabular-nums text-surface-muted">
                함께 {synergy.totalCount}판 · {synergy.win}승 {synergy.lose}패
              </div>
            </div>

            <div
              className={`shrink-0 text-sm font-semibold tabular-nums ${getWinRateColor(
                synergy.winRate
              )}`}
            >
              {synergy.winRate}%
            </div>
          </button>
        );
      })}

      {hasMore && (
        <button
          type="button"
          onClick={() => setDisplayCount(MAX_COUNT)}
          className={MORE_BUTTON_CLASS}
        >
          더보기
        </button>
      )}
    </div>
  );
};

export default TeamworkStats;
