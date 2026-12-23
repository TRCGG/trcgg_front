import { useEffect, useState } from "react";
import { getRecentSearches, removeRecentSearch, RecentSearch } from "@/utils/recentSearches";
import {
  FavoriteSearch,
  getFavoriteSearches,
  removeFavoriteSearch,
  toggleFavoriteSearch,
} from "@/utils/favoriteSearches";

const isSame = (a: RecentSearch, riotName: string, riotTag: string) =>
  a.riotName === riotName && a.riotTag === riotTag;

/** localStorage의 최근 검색·즐겨찾기. 서버 렌더와 어긋나지 않게 마운트한 뒤에 읽는다. */
const useSearchHistory = () => {
  const [recent, setRecent] = useState<RecentSearch[]>([]);
  const [favorites, setFavorites] = useState<FavoriteSearch[]>([]);

  useEffect(() => {
    setRecent(getRecentSearches());
    setFavorites(getFavoriteSearches());
  }, []);

  const removeRecent = (riotName: string, riotTag: string) => {
    removeRecentSearch(riotName, riotTag);
    setRecent((prev) => prev.filter((item) => !isSame(item, riotName, riotTag)));
  };

  const removeFavorite = (riotName: string, riotTag: string) => {
    removeFavoriteSearch(riotName, riotTag);
    setFavorites((prev) => prev.filter((item) => !isSame(item, riotName, riotTag)));
  };

  const toggleFavorite = (riotName: string, riotTag: string) => {
    toggleFavoriteSearch({ riotName, riotTag });
    setFavorites(getFavoriteSearches());
  };

  const isFavorite = (riotName: string, riotTag: string) =>
    favorites.some((item) => isSame(item, riotName, riotTag));

  return { recent, favorites, removeRecent, removeFavorite, toggleFavorite, isFavorite };
};

export type SearchHistory = ReturnType<typeof useSearchHistory>;

export default useSearchHistory;
