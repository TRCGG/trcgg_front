import Link from "next/link";
import { RecentSearch } from "@/utils/recentSearches";
import { SearchHistory } from "@/hooks/searchUserList/useSearchHistory";

const MAX_CHIPS = 6;

const summonerPath = ({ riotName, riotTag }: RecentSearch) =>
  `/summoners/${encodeURIComponent(riotName)}/${encodeURIComponent(riotTag)}`;

interface ChipProps {
  item: RecentSearch;
  starred?: boolean;
  removeLabel: string;
  onRemove: () => void;
}

const HistoryChip = ({ item, starred = false, removeLabel, onRemove }: ChipProps) => (
  <span className="group inline-flex h-[34px] max-w-full shrink-0 items-center rounded-full border border-surface-cardBorder bg-surface-card transition-colors hover:border-surface-chipBorder hover:bg-surface-hoverBg">
    <Link href={summonerPath(item)}>
      <a className="flex h-full min-w-0 items-center gap-1.5 rounded-full pl-3 text-[13px] text-surface-heading focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText">
        {starred && (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-[13px] w-[13px] shrink-0 fill-blueText"
          >
            <path d="M12 2l2.9 6.3 6.9.7-5.1 4.6 1.4 6.8L12 17.8 5.9 20.4l1.4-6.8L2.2 9l6.9-.7z" />
          </svg>
        )}
        <span className="truncate">{item.riotName}</span>
        <span className="shrink-0 text-surface-muted">#{item.riotTag}</span>
      </a>
    </Link>
    <button
      type="button"
      aria-label={removeLabel}
      onClick={onRemove}
      className="mx-1.5 grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full text-surface-muted transition-colors hover:bg-surface-chip hover:text-surface-heading"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-3 w-3"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
      >
        <path d="M6 6l12 12M6 18L18 6" />
      </svg>
    </button>
  </span>
);

interface ChipRowProps {
  label: string;
  children: React.ReactNode;
}

const ChipRow = ({ label, children }: ChipRowProps) => (
  <div className="flex items-center gap-2.5 md:items-start md:gap-3">
    <span className="shrink-0 text-xs text-surface-muted md:w-14 md:pt-2">{label}</span>
    {/* 모바일은 한 줄 가로 스크롤, 데스크톱은 한 줄 높이로 잘라 넘친 칩을 통째로 숨긴다. */}
    <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto scrollbar-none md:h-[34px] md:flex-wrap md:gap-y-4 md:overflow-hidden">
      {children}
    </div>
  </div>
);

/** 메인 검색창 아래에 늘 보이는 즐겨찾기·최근 검색. 눌러서 바로 소환사 페이지로 간다. */
const SearchHistoryChips = ({ history }: { history: SearchHistory }) => {
  const { recent, favorites, removeRecent, removeFavorite } = history;
  if (recent.length === 0 && favorites.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      {favorites.length > 0 && (
        <ChipRow label="즐겨찾기">
          {favorites.slice(0, MAX_CHIPS).map((item) => (
            <HistoryChip
              key={`fav-${item.riotName}-${item.riotTag}`}
              item={item}
              starred
              removeLabel={`${item.riotName}#${item.riotTag} 즐겨찾기 해제`}
              onRemove={() => removeFavorite(item.riotName, item.riotTag)}
            />
          ))}
        </ChipRow>
      )}
      {recent.length > 0 && (
        <ChipRow label="최근 검색">
          {recent.slice(0, MAX_CHIPS).map((item) => (
            <HistoryChip
              key={`recent-${item.riotName}-${item.riotTag}`}
              item={item}
              removeLabel={`${item.riotName}#${item.riotTag} 최근 검색에서 삭제`}
              onRemove={() => removeRecent(item.riotName, item.riotTag)}
            />
          ))}
        </ChipRow>
      )}
    </div>
  );
};

export default SearchHistoryChips;
