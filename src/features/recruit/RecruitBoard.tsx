import { useState } from "react";
import useNow from "@/hooks/common/useNow";
import useRecruits from "@/hooks/recruit/useRecruits";
import { RecruitListItem, RecruitType } from "@/data/types/recruit";
import MyRecruitCard from "./MyRecruitCard";
import { recruitErrorMessage } from "./recruitErrors";
import { RecruitSkeleton } from "./RecruitGate";
import { TYPE_LABEL } from "./recruitMeta";
import RecruitTimeline from "./RecruitTimeline";
import { buttonClass, CARD_CLASS, FOCUS_RING } from "./RecruitUi";

type Tab = "open" | "closed";
type TypeFilter = RecruitType | "ALL";

const TABS: { key: Tab; label: string }[] = [
  { key: "open", label: "진행 중" },
  { key: "closed", label: "종료" },
];

const TYPE_FILTERS: { key: TypeFilter; label: string }[] = [
  { key: "ALL", label: "전체" },
  { key: "CUSTOM", label: TYPE_LABEL.CUSTOM },
  { key: "FLEX", label: TYPE_LABEL.FLEX },
  { key: "ARAM", label: TYPE_LABEL.ARAM },
];

const canApply = (item: RecruitListItem) => !item.myEntry && item.applyBlock === null;

const RecruitBoard = ({ guildId }: { guildId: string }) => {
  const now = useNow();
  const [tab, setTab] = useState<Tab>("open");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("ALL");
  const [onlyApplicable, setOnlyApplicable] = useState(false);
  const openQuery = useRecruits(guildId, "open");
  const closedQuery = useRecruits(guildId, "closed", tab === "closed");

  const query = tab === "open" ? openQuery : closedQuery;
  const openItems = openQuery.data ?? [];
  const items = (query.data ?? []).filter(
    (item) =>
      (typeFilter === "ALL" || item.recruitType === typeFilter) &&
      (tab === "closed" || !onlyApplicable || canApply(item))
  );

  const emptyMessage = () => {
    if (query.data && query.data.length > 0) return "조건에 맞는 모집이 없어요";
    return tab === "open" ? "진행 중인 모집이 없어요" : "종료된 모집이 없어요";
  };

  const renderList = () => {
    if (query.isLoading) return <RecruitSkeleton />;
    if (query.isError) {
      return (
        <div className={`${CARD_CLASS} py-10 text-center text-sm text-surface-muted`}>
          <p>{recruitErrorMessage(query.error)}</p>
          <button
            type="button"
            onClick={() => query.refetch()}
            className={`${buttonClass("ghost", "sm")} mt-3`}
          >
            다시 시도
          </button>
        </div>
      );
    }
    if (items.length === 0) {
      return (
        <div className={`${CARD_CLASS} py-10 text-center text-sm text-surface-muted`}>
          {emptyMessage()}
        </div>
      );
    }
    return <RecruitTimeline items={items} now={now} closed={tab === "closed"} />;
  };

  return (
    <>
      <MyRecruitCard items={openItems} now={now} />

      <div role="tablist" className="mt-7 flex gap-6 border-b border-surface-rowLine text-sm">
        {TABS.map(({ key, label }) => {
          const active = tab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(key)}
              className={`flex items-center gap-1.5 pb-[11px] ${FOCUS_RING} ${
                active
                  ? "font-bold text-surface-heading shadow-[inset_0_-2px_0_theme(colors.surface.heading)]"
                  : "text-surface-muted hover:text-surface-heading"
              }`}
            >
              {label}
              {key === "open" && openQuery.data && (
                <span className="text-xs font-normal tabular-nums text-surface-muted">
                  {openItems.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mb-[18px] mt-3.5 flex flex-wrap items-center gap-1.5">
        {TYPE_FILTERS.map(({ key, label }) => {
          const active = typeFilter === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => setTypeFilter(key)}
              className={`h-8 rounded-full border px-3 text-[12.5px] font-semibold transition-colors ${FOCUS_RING} ${
                active
                  ? "border-surface-heading bg-surface-heading text-page-bg"
                  : "border-surface-chipBorder bg-surface-chip text-surface-subtle hover:border-surface-hoverBorder"
              }`}
            >
              {label}
            </button>
          );
        })}
        {tab === "open" && (
          <label
            htmlFor="recruit-only-applicable"
            className="ml-auto flex cursor-pointer items-center gap-2 text-[12.5px] text-surface-subtle"
          >
            <input
              id="recruit-only-applicable"
              type="checkbox"
              checked={onlyApplicable}
              onChange={(e) => setOnlyApplicable(e.target.checked)}
              className="h-4 w-4 cursor-pointer accent-surface-accent"
            />
            신청 가능한 것만 보기
          </label>
        )}
      </div>

      {renderList()}
    </>
  );
};

export default RecruitBoard;
