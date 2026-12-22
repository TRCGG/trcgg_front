import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import SearchBarResultList from "@/features/search/SearchBarResultList";
import RecentSearchList from "@/features/search/RecentSearchList";
import useClickOutside from "@/hooks/common/useClickOutside";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import useUserSearchController from "@/hooks/searchUserList/useUserSearchController";
import { SearchIcon } from "./headerIcons";

interface Props {
  inputId: string;
  autoFocus?: boolean;
  className?: string;
}

/** 헤더 검색창. 헤더가 페이지를 옮겨도 남아 있어서, 이동하면 입력과 목록을 비운다. */
const HeaderSearch = ({ inputId, autoFocus = false, className = "" }: Props) => {
  const router = useRouter();
  const { guildId } = useGuildManagement();
  const [searchTerm, setSearchTerm] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { users, isLoading, isError, handleSearchButtonClick } = useUserSearchController(
    searchTerm,
    guildId
  );

  useClickOutside(containerRef, () => setIsFocused(false));

  useEffect(() => {
    setSearchTerm("");
    setIsFocused(false);
  }, [router.asPath]);

  const openSummoner = (riotName: string, riotTag: string) =>
    router.push(`/summoners/${encodeURIComponent(riotName)}/${encodeURIComponent(riotTag)}`);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <label
        htmlFor={inputId}
        className="flex h-10 w-full cursor-text items-center gap-2 rounded-[10px] border border-nav-fieldBorder bg-nav-field px-3 transition-colors focus-within:border-blueText"
      >
        <SearchIcon className="h-4 w-4 shrink-0 text-surface-muted" />
        <input
          id={inputId}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onKeyDown={(e) => e.key === "Enter" && handleSearchButtonClick()}
          // 모바일에서 검색 아이콘을 눌러 연 경우에만 바로 입력하게 한다.
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus={autoFocus}
          aria-label="소환사 검색"
          autoComplete="off"
          placeholder="소환사 검색"
          className="min-w-0 flex-1 border-none bg-transparent text-base text-surface-heading md:text-[13.5px] outline-none placeholder:text-surface-muted"
        />
      </label>
      {searchTerm.length >= 2 ? (
        <SearchBarResultList
          isLoading={isLoading}
          isError={isError}
          users={users}
          enable={isFocused}
          searchTerm={searchTerm}
        />
      ) : (
        <RecentSearchList enable={isFocused} onSearchClick={openSummoner} />
      )}
    </div>
  );
};

export default HeaderSearch;
