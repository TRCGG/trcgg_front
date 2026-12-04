import { useEffect, useRef } from "react";
import Link from "next/link";

import Wordmark from "@/components/ui/Wordmark";
import { NavGroup, isLeafActive } from "@/components/layout/navConfig";
import { SearchIcon } from "./headerIcons";

interface Props {
  group: NavGroup;
  pathname: string;
  /** 메인 바가 화면 위로 사라져 이 바만 상단에 붙어 있는 상태 */
  stuck: boolean;
  showSearch: boolean;
  onSearchClick: () => void;
}

const FADE = "transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none";

const SubTabBar = ({ group, pathname, stuck, showSearch, onSearchClick }: Props) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLAnchorElement>(null);

  // 좁은 화면에서 활성 탭이 가로 스크롤 밖에 있으면 보이는 곳으로 당긴다. scrollIntoView는 세로로도 움직여서 쓰지 않는다.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const tab = activeRef.current;
    if (!scroller || !tab) return;
    const left = tab.offsetLeft - scroller.offsetLeft;
    const right = left + tab.offsetWidth;
    if (left < scroller.scrollLeft || right > scroller.scrollLeft + scroller.clientWidth) {
      scroller.scrollLeft = left - (scroller.clientWidth - tab.offsetWidth) / 2;
    }
  }, [pathname]);

  return (
    // 붙기 전에는 헤더의 둘째 줄로 보이게 배경 없이 두고, 콘텐츠 위에 떠 있을 때만 배경을 깐다.
    <div
      className={`sticky top-0 z-40 h-11 border-b border-nav-barLine transition-[background-color,backdrop-filter] duration-300 ease-out motion-reduce:transition-none ${
        stuck ? "bg-[theme(colors.nav.bar/0.85)] backdrop-blur-[8px]" : "backdrop-blur-none"
      }`}
    >
      <div className="site-container flex h-full items-center">
        <div
          aria-hidden={!stuck}
          className={`flex shrink-0 items-center overflow-hidden ${FADE} ${
            stuck ? "mr-2 w-auto opacity-100" : "pointer-events-none w-0 -translate-x-1 opacity-0"
          }`}
        >
          <Link href="/">
            <a
              tabIndex={stuck ? undefined : -1}
              aria-label="GMOK 홈"
              className="flex shrink-0 items-center rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueText"
            >
              <Wordmark className="h-3.5 text-surface-heading" />
            </a>
          </Link>
          <span aria-hidden="true" className="mx-3 h-4 w-px bg-nav-fieldBorder" />
          <span className="whitespace-nowrap text-sm font-semibold text-surface-heading">
            {group.label}
          </span>
        </div>

        <div
          ref={scrollerRef}
          className={`flex min-w-0 flex-1 items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            stuck ? "" : "-ml-3"
          }`}
        >
          <nav aria-label="하위 메뉴" className="flex items-center gap-1">
            {group.children.map((leaf) => {
              const active = isLeafActive(leaf, pathname);
              return (
                <Link key={leaf.href} href={leaf.href}>
                  <a
                    ref={active ? activeRef : undefined}
                    aria-current={active ? "page" : undefined}
                    className={`flex h-8 shrink-0 items-center whitespace-nowrap rounded-lg px-3 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blueText ${
                      active
                        ? "bg-nav-tabActive font-medium text-surface-heading"
                        : "text-surface-subtle hover:bg-nav-tabHover hover:text-surface-heading"
                    }`}
                  >
                    {leaf.label}
                  </a>
                </Link>
              );
            })}
          </nav>
        </div>

        {showSearch && (
          <button
            type="button"
            onClick={onSearchClick}
            aria-label="소환사 검색"
            tabIndex={stuck ? undefined : -1}
            aria-hidden={!stuck}
            className={`ml-2 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-surface-muted hover:bg-nav-tabHover hover:text-surface-heading focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText ${FADE} ${
              stuck ? "opacity-100" : "pointer-events-none translate-y-1 opacity-0"
            }`}
          >
            <SearchIcon className="h-[18px] w-[18px]" />
          </button>
        )}
      </div>
    </div>
  );
};

export default SubTabBar;
