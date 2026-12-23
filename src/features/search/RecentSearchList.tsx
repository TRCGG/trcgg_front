import { useEffect, useState } from "react";
import {
  clearRecentSearches,
  getRecentSearches,
  removeRecentSearch,
  RecentSearch,
} from "@/utils/recentSearches";
import { getFavoriteSearches, toggleFavoriteSearch } from "@/utils/favoriteSearches";
import { SEARCH_PANEL_CLASS, STAR_PATH } from "./searchPanel";

interface Props {
  enable: boolean;
  onSearchClick: (riotName: string, riotTag: string) => void;
}

type TabType = "recent" | "favorite";

const TABS: { key: TabType; label: string }[] = [
  { key: "recent", label: "최근 검색" },
  { key: "favorite", label: "즐겨찾기" },
];

const isSame = (a: RecentSearch, b: RecentSearch) =>
  a.riotName === b.riotName && a.riotTag === b.riotTag;

const ICON_BUTTON =
  "grid h-7 w-7 shrink-0 place-items-center rounded-md transition-colors hover:bg-surface-chip focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText";

const RecentSearchList = ({ enable, onSearchClick }: Props) => {
  const [activeTab, setActiveTab] = useState<TabType>("recent");
  const [recent, setRecent] = useState<RecentSearch[]>([]);
  const [favorites, setFavorites] = useState<RecentSearch[]>([]);

  useEffect(() => {
    if (!enable) return;
    setRecent(getRecentSearches());
    setFavorites(getFavoriteSearches());
  }, [enable]);

  if (!enable || (recent.length === 0 && favorites.length === 0)) return null;

  const list = activeTab === "recent" ? recent : favorites;

  const toggleFavorite = (item: RecentSearch) => {
    toggleFavoriteSearch(item);
    setFavorites(getFavoriteSearches());
  };

  const removeRecent = (item: RecentSearch) => {
    removeRecentSearch(item.riotName, item.riotTag);
    setRecent((prev) => prev.filter((r) => !isSame(r, item)));
  };

  const clearRecent = () => {
    clearRecentSearches();
    setRecent([]);
  };

  return (
    <div className={SEARCH_PANEL_CLASS}>
      <div className="flex items-end justify-between border-b border-surface-rowLine px-4 pt-3">
        <div role="tablist" className="flex gap-5">
          {TABS.map((tab) => {
            const active = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`-mb-px border-b-2 pb-2.5 transition-colors ${
                  active
                    ? "border-surface-heading font-semibold text-surface-heading"
                    : "border-transparent text-surface-muted hover:text-surface-heading"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        {activeTab === "recent" && recent.length > 0 && (
          <button
            type="button"
            onClick={clearRecent}
            className="pb-2.5 text-xs text-surface-muted transition-colors hover:text-surface-heading"
          >
            전체 삭제
          </button>
        )}
      </div>

      {list.length === 0 ? (
        <p className="px-4 py-8 text-center text-surface-muted">
          {activeTab === "recent" ? "최근 검색 기록이 없습니다." : "즐겨찾기한 소환사가 없습니다."}
        </p>
      ) : (
        <ul className="max-h-[360px] overflow-y-auto py-1">
          {list.map((item) => {
            const starred = favorites.some((f) => isSame(f, item));
            const fullName = `${item.riotName}#${item.riotTag}`;
            return (
              <li
                key={`${item.riotName}-${item.riotTag}`}
                className="flex items-center gap-0.5 pr-2 transition-colors hover:bg-surface-hoverBg"
              >
                <button
                  type="button"
                  onClick={() => onSearchClick(item.riotName, item.riotTag)}
                  className="flex h-10 min-w-0 flex-1 items-center gap-1.5 pl-4 text-left focus-visible:bg-surface-hoverBg focus-visible:outline-none"
                >
                  <span className="truncate font-medium text-surface-heading">{item.riotName}</span>
                  <span className="shrink-0 text-surface-muted">#{item.riotTag}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={starred}
                  aria-label={starred ? `${fullName} 즐겨찾기 해제` : `${fullName} 즐겨찾기 추가`}
                  onClick={() => toggleFavorite(item)}
                  className={ICON_BUTTON}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    strokeWidth={1.6}
                    strokeLinejoin="round"
                    className={`h-4 w-4 ${
                      starred
                        ? "fill-blueText stroke-blueText"
                        : "fill-transparent stroke-surface-muted hover:stroke-surface-heading"
                    }`}
                  >
                    <path d={STAR_PATH} />
                  </svg>
                </button>
                {activeTab === "recent" && (
                  <button
                    type="button"
                    aria-label={`${fullName} 최근 검색에서 삭제`}
                    onClick={() => removeRecent(item)}
                    className={`${ICON_BUTTON} text-surface-muted hover:text-surface-heading`}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.2}
                      strokeLinecap="round"
                    >
                      <path d="M6 6l12 12M6 18L18 6" />
                    </svg>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default RecentSearchList;
