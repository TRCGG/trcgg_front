import { useEffect, useRef, useState } from "react";

export type SummonerTab = "overview" | "champion" | "h2h" | "competition";

interface Props {
  activeTab: SummonerTab;
  onTabChange: (tab: SummonerTab) => void;
}

const TABS: { key: SummonerTab; label: string }[] = [
  { key: "overview", label: "종합" },
  { key: "champion", label: "챔피언" },
  { key: "h2h", label: "상대전적" },
  { key: "competition", label: "대회" },
];

/** 가로로 넘칠 때 스크롤 여지를 알리는 가장자리 페이드 */
const ScrollHint = ({ side }: { side: "left" | "right" }) => (
  <div
    aria-hidden
    className={`pointer-events-none absolute inset-y-0 w-10 ${
      side === "left"
        ? "left-0 bg-gradient-to-r from-page-bg to-transparent"
        : "right-0 bg-gradient-to-l from-page-bg to-transparent"
    }`}
  />
);

const SummonerTabBar = ({ activeTab, onTabChange }: Props) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    const update = () => {
      setCanScrollLeft(el.scrollLeft > 1);
      setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="relative">
      {/* 바닥선은 그림자로 긋는다. overflow-x가 auto면 -mb-px로 겹친 밑줄이 세로 스크롤을 만든다. */}
      <div
        ref={scrollRef}
        role="tablist"
        aria-label="전적 보기"
        className="flex gap-6 overflow-x-auto shadow-[inset_0_-1px_0_theme(colors.surface.rowLine)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {TABS.map(({ key, label }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(key)}
              className={`shrink-0 whitespace-nowrap border-b-2 pb-3 pt-1 text-[15px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blueText ${
                active
                  ? "border-surface-heading font-semibold text-surface-heading"
                  : "border-transparent text-surface-muted hover:text-surface-heading"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {canScrollLeft && <ScrollHint side="left" />}
      {canScrollRight && <ScrollHint side="right" />}
    </div>
  );
};

export default SummonerTabBar;
