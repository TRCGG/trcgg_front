import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import Wordmark from "@/components/ui/Wordmark";
import useCurrentUrl from "@/hooks/navigation/useCurrentUrl";
import useRoutePath from "@/hooks/navigation/useRoutePath";
import DiscordLoginButton from "@/components/ui/DiscordLoginButton";
import LoginHintBubble from "@/components/ui/LoginHintBubble";
import SiteLiveTag from "@/features/statistics/SiteLiveTag";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import startDiscordLogin from "@/utils/discordLogin";
import { findActiveGroup } from "@/components/layout/navConfig";
import HeaderSearch from "./HeaderSearch";
import MainTabs from "./MainTabs";
import SubTabBar from "./SubTabBar";
import { SearchIcon, UploadIcon } from "./headerIcons";

const DESKTOP_SEARCH_ID = "site-search";
const MOBILE_SEARCH_ID = "site-search-mobile";
// 761~1023px는 메인 탭이 들어가야 해서 검색창을 아이콘으로 접는다.
const DESKTOP_QUERY = "(min-width: 1024px)";
const SITE_NAV_PAGES = ["/about", "/tournament", "/guide", "/faq"];

const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueText";

/**
 * 모든 페이지가 함께 쓰는 상단 내비게이션(app/providers.tsx에서 한 번 그린다).
 * 메인 바와 서브탭 바를 형제로 두어야 서브탭 바가 페이지 끝까지 sticky로 붙어 있다.
 */
const SiteHeader = () => {
  const url = useCurrentUrl();
  const pathname = useRoutePath();
  const { isLoggedIn, isAuthPending, isAuthError, username, canUploadReplay } =
    useGuildManagement();

  const isHome = pathname === "/";
  // 소개·이용방법·FAQ·게시판(비로그인 `/` 포함)은 자체 상단바(SiteNav)를 쓴다.
  const usesSiteNav =
    (isHome && !isLoggedIn) || SITE_NAV_PAGES.includes(pathname) || pathname.startsWith("/board");
  // 비로그인 `/`는 소개 화면이라 '내전 전적'으로 치지 않는다.
  const activePath = isHome && !isLoggedIn ? "" : pathname;
  const group = findActiveGroup(activePath);
  const hasSubTabs = !!group && group.children.length > 0;
  // `/`에는 본문에 큰 검색창이 있고, 비로그인이면 검색할 클랜이 없다.
  const showSearch = isLoggedIn && !isHome;

  const topRef = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 0);
      setStuck((topRef.current?.getBoundingClientRect().bottom ?? 1) <= 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    setMobileSearchOpen(false);
  }, [url]);

  const openSearch = () => {
    window.scrollTo({ top: 0 });
    if (window.matchMedia(DESKTOP_QUERY).matches) {
      document.getElementById(DESKTOP_SEARCH_ID)?.focus();
      return;
    }
    if (mobileSearchOpen) document.getElementById(MOBILE_SEARCH_ID)?.focus();
    else setMobileSearchOpen(true);
  };

  const replayActive = pathname === "/replay";

  if (usesSiteNav) return null;

  return (
    <>
      <div
        ref={topRef}
        className={
          hasSubTabs
            ? "relative z-50"
            : `sticky top-0 z-50 border-b border-nav-barLine transition-[background-color,backdrop-filter] duration-300 ease-out motion-reduce:transition-none ${
                scrolled
                  ? "bg-[theme(colors.nav.bar/0.85)] backdrop-blur-[8px]"
                  : "backdrop-blur-none"
              }`
        }
      >
        <div className="site-container">
          <div className="flex h-14 items-center gap-6 min-[761px]:h-[60px] lg:gap-9">
            <Link
              href="/"
              aria-label="GMOK 홈"
              className={`flex shrink-0 items-center rounded ${FOCUS_RING}`}
            >
              <Wordmark className="h-5 text-surface-heading min-[761px]:h-[22px]" />
            </Link>
            <div className="hidden h-full shrink-0 min-[761px]:block">
              <MainTabs pathname={activePath} />
            </div>

            <div className="ml-auto flex min-w-0 items-center gap-2.5">
              {isHome && <SiteLiveTag className="hidden lg:inline-flex" />}
              {showSearch && (
                <>
                  <HeaderSearch inputId={DESKTOP_SEARCH_ID} className="hidden w-[240px] lg:block" />
                  <button
                    type="button"
                    onClick={() => setMobileSearchOpen((open) => !open)}
                    aria-label="소환사 검색"
                    aria-expanded={mobileSearchOpen}
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg text-surface-muted transition-colors hover:bg-nav-tabHover hover:text-surface-heading lg:hidden ${FOCUS_RING} ${
                      mobileSearchOpen ? "bg-nav-tabHover text-surface-heading" : ""
                    }`}
                  >
                    <SearchIcon className="h-[18px] w-[18px]" />
                  </button>
                </>
              )}
              {canUploadReplay && (
                <Link
                  href="/replay"
                  aria-current={replayActive ? "page" : undefined}
                  aria-label="리플레이 업로드"
                  title="리플레이 업로드"
                  className={`hidden h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] border px-2.5 text-[13px] lg:px-3 font-semibold text-primary1 transition-colors hover:border-surface-hoverBorder hover:bg-surface-hoverBg min-[761px]:inline-flex ${FOCUS_RING} ${
                    replayActive
                      ? "border-surface-hoverBorder bg-surface-hoverBg"
                      : "border-nav-buttonBorder"
                  }`}
                >
                  <UploadIcon className="h-4 w-4 text-blueText" />
                  {/* 업로드는 주로 PC 넓은 화면에서 하므로 좁을 땐 아이콘만 남긴다. */}
                  <span className="hidden lg:inline">리플레이 업로드</span>
                </Link>
              )}
              {(showSearch || canUploadReplay) && (
                <span
                  aria-hidden="true"
                  className="hidden h-[18px] w-px shrink-0 bg-nav-fieldBorder min-[761px]:block"
                />
              )}
              <div className="relative min-w-0">
                <DiscordLoginButton onClick={startDiscordLogin} username={username} />
                {!isAuthPending && !isAuthError && !username && <LoginHintBubble />}
              </div>
            </div>
          </div>

          {showSearch && mobileSearchOpen && (
            <div className="pb-3 lg:hidden">
              <HeaderSearch inputId={MOBILE_SEARCH_ID} autoFocus />
            </div>
          )}

          <div className="-ml-3 h-10 overflow-x-auto [scrollbar-width:none] min-[761px]:hidden [&::-webkit-scrollbar]:hidden">
            <MainTabs pathname={activePath} compact />
          </div>
        </div>
      </div>

      {hasSubTabs && group && (
        <SubTabBar
          group={group}
          pathname={activePath}
          stuck={stuck}
          showSearch={showSearch}
          onSearchClick={openSearch}
        />
      )}
    </>
  );
};

export default SiteHeader;
