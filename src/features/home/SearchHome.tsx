import React, { useEffect } from "react";
import Footer from "@/components/layout/Footer";
import NoGuildModal from "@/features/discordLogin/NoGuildModal";
import DonateLinkButton from "@/features/donation/DonateLinkButton";
import SummonerSearchBox from "@/features/search/SummonerSearchBox";
import SearchHistoryChips from "@/features/home/SearchHistoryChips";
import useModal from "@/hooks/common/useModal";
import useSearchHistory from "@/hooks/searchUserList/useSearchHistory";
import useGuildManagement from "@/hooks/auth/useGuildManagement";

/** 로그인한 사용자의 `/`: 소환사 검색 화면. */
const SearchHome = () => {
  const {
    isOpen: isNoGuildModalOpen,
    open: openNoGuildModal,
    close: closeNoGuildModal,
  } = useModal();
  const { guildId, isLoggedIn, hasOwnGuild, isLoadingGuilds } = useGuildManagement();
  const searchHistory = useSearchHistory();

  // 로그인 했지만 가입된 길드가 없을 때 모달 띄움
  useEffect(() => {
    if (isLoggedIn && !isLoadingGuilds && !hasOwnGuild) {
      openNoGuildModal();
    }
  }, [isLoggedIn, isLoadingGuilds, hasOwnGuild, openNoGuildModal]);

  return (
    <>
      {/* `/`는 비로그인 시 소개 화면이라 app/providers.tsx가 공용 여백·푸터를 주지 않는다. 여기서 직접 붙인다. */}
      <div>
        {/* 화면 높이에 비례해 위아래를 띄워, 큰 화면에서도 검색 영역이 위로 몰리지 않게 한다. */}
        <main className="mx-auto flex w-full max-w-[672px] flex-col items-center px-4 pb-[max(72px,12vh)] pt-[max(40px,8vh)] md:pb-[max(112px,12vh)] md:pt-[max(72px,12vh)]">
          <div className="w-[220px] md:w-[360px] xl:w-[400px]">
            {/* 정적 배포라 next/image 리사이즈가 없어, 크기별 WebP를 직접 두고 브라우저가 고르게 한다. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/home-logo-800.webp"
              srcSet="/images/home-logo-440.webp 440w, /images/home-logo-800.webp 800w, /images/home-logo-1200.webp 1200w"
              sizes="(min-width: 1280px) 400px, (min-width: 768px) 360px, 220px"
              width={400}
              height={205}
              alt="GMOK"
              className="h-auto w-full"
            />
          </div>
          <div className="mt-9 w-full md:mt-12">
            <SummonerSearchBox
              guildId={guildId}
              isFavorite={searchHistory.isFavorite}
              onToggleFavorite={searchHistory.toggleFavorite}
            />
          </div>
          <div className="mt-6 w-full md:px-1">
            <SearchHistoryChips history={searchHistory} />
          </div>
          <div className="mt-10 flex justify-center">
            <DonateLinkButton />
          </div>
        </main>

        <NoGuildModal isOpen={isNoGuildModalOpen} onClose={closeNoGuildModal} />
      </div>
      <Footer />
    </>
  );
};

export default SearchHome;
