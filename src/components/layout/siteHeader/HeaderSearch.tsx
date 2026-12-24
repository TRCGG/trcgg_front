import { FocusEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import useCurrentUrl from "@/hooks/navigation/useCurrentUrl";
import SearchBarResultList from "@/features/search/SearchBarResultList";
import RecentSearchList from "@/features/search/RecentSearchList";
import useClickOutside from "@/hooks/common/useClickOutside";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import { confirmLeave } from "@/hooks/common/useLeaveWarning";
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
  const url = useCurrentUrl();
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
  }, [url]);

  useEffect(() => {
    if (!isFocused) return undefined;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFocused(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isFocused]);

  // Safari는 버튼을 눌러도 포커스를 주지 않아 relatedTarget이 비므로, 다른 요소로 옮겨 간 게 확실할 때만 닫는다.
  const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setIsFocused(false);
  };

  const openSummoner = (riotName: string, riotTag: string) => {
    // 지금 보고 있는 소환사를 고르면 주소가 그대로라 목록을 직접 닫아야 한다.
    setIsFocused(false);
    if (!confirmLeave()) return;
    router.push(`/summoners/${encodeURIComponent(riotName)}/${encodeURIComponent(riotTag)}`);
  };

  const search = () => {
    if (searchTerm.trim()) setIsFocused(false);
    handleSearchButtonClick();
  };

  return (
    <div ref={containerRef} onBlur={handleBlur} className={`relative ${className}`}>
      <label
        htmlFor={inputId}
        className="flex h-10 w-full cursor-text items-center gap-2 rounded-[10px] border border-nav-fieldBorder bg-nav-field px-3 transition-colors focus-within:border-blueText"
      >
        <SearchIcon className="h-4 w-4 shrink-0 text-surface-muted" />
        <input
          id={inputId}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsFocused(true);
          }}
          onFocus={() => setIsFocused(true)}
          // Esc로 닫으면 포커스는 그대로라, 다시 눌렀을 때 onFocus가 오지 않는다.
          onClick={() => setIsFocused(true)}
          onKeyDown={(e) => e.key === "Enter" && search()}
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
          onSelect={openSummoner}
        />
      ) : (
        <RecentSearchList enable={isFocused} onSearchClick={openSummoner} />
      )}
    </div>
  );
};

export default HeaderSearch;
