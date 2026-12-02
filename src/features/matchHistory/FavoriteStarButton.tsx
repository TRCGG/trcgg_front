import { useEffect, useState } from "react";
import { isFavoriteSearch, toggleFavoriteSearch } from "@/utils/favoriteSearches";

interface Props {
  riotName: string;
  riotTag: string;
}

/** 소환사 즐겨찾기 토글. 목록은 브라우저(localStorage)에만 있어, 첫 렌더 뒤에 읽어 서버 HTML과 어긋나지 않게 한다. */
const FavoriteStarButton = ({ riotName, riotTag }: Props) => {
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    setIsFavorite(isFavoriteSearch(riotName, riotTag));
  }, [riotName, riotTag]);

  const label = isFavorite ? "즐겨찾기 해제" : "즐겨찾기 추가";

  return (
    <button
      type="button"
      aria-pressed={isFavorite}
      aria-label={label}
      title={label}
      onClick={() => setIsFavorite(toggleFavoriteSearch({ riotName, riotTag }))}
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg transition-[color,background-color,transform] hover:bg-surface-hoverBg active:scale-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText ${
        isFavorite ? "text-yellow" : "text-surface-muted hover:text-surface-heading"
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill={isFavorite ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinejoin="round"
        className="h-5 w-5 md:h-[22px] md:w-[22px]"
      >
        <path d="M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.9l-5.25 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5z" />
      </svg>
    </button>
  );
};

export default FavoriteStarButton;
