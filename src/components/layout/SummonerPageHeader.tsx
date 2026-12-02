// components/layout/SummonerPageHeader.tsx
import Image from "next/image";
import { useRouter } from "next/router";
import { useRef, useState } from "react";
import TextLogo from "@/assets/images/text-logo.png";
import NavBar from "@/components/layout/NavBar";
import SearchBarSmall from "@/components/form/SearchBarSmall";
import SearchBarResultList from "@/features/search/SearchBarResultList";
import RecentSearchList from "@/features/search/RecentSearchList";
import DiscordLoginButton from "@/components/ui/DiscordLoginButton";
import GuildDropdown from "@/features/discordLogin/GuildDropdown";
import DonateLinkButton from "@/features/donation/DonateLinkButton";
import useClickOutside from "@/hooks/common/useClickOutside";
import { PlayerInfo } from "@/data/types/user";
import { GuildInfo } from "@/data/types/auth";
import startDiscordLogin from "@/utils/discordLogin";

export interface SummonerPageHeaderProps {
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  onSearch: () => void;
  isLoading: boolean;
  isError: boolean;
  users: PlayerInfo[];
  guilds: GuildInfo[];
  selectedGuildId: string;
  onGuildChange: (encodedGuildId: string) => void;
  username?: string;
  isLoggedIn: boolean;
}

const SummonerPageHeader = ({
  searchTerm,
  setSearchTerm,
  onSearch,
  isLoading,
  isError,
  users,
  guilds,
  selectedGuildId,
  onGuildChange,
  username,
  isLoggedIn,
}: SummonerPageHeaderProps) => {
  const router = useRouter();
  const searchContainerRef = useRef(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  useClickOutside(searchContainerRef, () => setIsSearchFocused(false));

  // 최근 검색어 클릭 핸들러
  const handleRecentSearchClick = (riotName: string, riotTag: string) => {
    router.push(`/summoners/${encodeURIComponent(riotName)}/${encodeURIComponent(riotTag)}`);
  };

  return (
    <header className="flex flex-col md:flex-row justify-start md:justify-between pt-4 md:pt-6 px-4 md:px-0 md:items-center md:min-w-[1080px]">
      <div className="flex flex-col md:flex-row items-center gap-4 md:min-w-[450px]">
        {/* 모바일: 로고와 클랜/디스코드 버튼을 한 행에 배치 (PC에서는 contents로 그룹 해제) */}
        <div className="flex w-full items-center justify-between md:contents">
          <div className="w-[115px] h-[64px] justify-start">
            <Image
              src={TextLogo}
              alt="logo"
              width={115}
              height={64}
              priority
              className="cursor-pointer"
              onClick={() => router.push("/")}
            />
          </div>
          <div className="md:hidden flex gap-3 items-center relative z-20">
            {isLoggedIn && (
              <>
                <DonateLinkButton />
                <GuildDropdown
                  guilds={guilds}
                  selectedGuildId={selectedGuildId}
                  onGuildChange={onGuildChange}
                />
              </>
            )}
            <DiscordLoginButton onClick={startDiscordLogin} username={username} />
          </div>
        </div>
        <div ref={searchContainerRef} className="w-full md:w-[300px] z-10">
          <SearchBarSmall
            value={searchTerm}
            onChange={setSearchTerm}
            onSearch={onSearch}
            placeholder="플레이어 이름#KR1"
            onFocus={() => setIsSearchFocused(true)}
          />
          {/* 검색 결과 또는 최근 검색어 */}
          {searchTerm.length >= 2 ? (
            <SearchBarResultList
              isLoading={isLoading}
              isError={isError}
              users={users}
              enable={isSearchFocused}
              searchTerm={searchTerm}
            />
          ) : (
            <RecentSearchList enable={isSearchFocused} onSearchClick={handleRecentSearchClick} />
          )}
        </div>
      </div>
      <div className="flex items-center justify-start md:justify-end mt-3 md:mt-0 gap-3">
        <NavBar />
        {isLoggedIn && (
          <div className="hidden md:flex md:items-center md:gap-3">
            <DonateLinkButton />
            <GuildDropdown
              guilds={guilds}
              selectedGuildId={selectedGuildId}
              onGuildChange={onGuildChange}
            />
          </div>
        )}
        <div className="hidden md:block">
          <DiscordLoginButton onClick={startDiscordLogin} username={username} />
        </div>
      </div>
    </header>
  );
};

export default SummonerPageHeader;
