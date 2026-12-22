import Link from "next/link";
import Tooltip from "@/components/ui/Tooltip";
import { RecruitListItem } from "@/data/types/recruit";
import {
  APPLY_BLOCK_LABEL,
  applyBlockReason,
  conditionLabel,
  formatLabels,
  seatLabel,
  totalCapacity,
  typeLabel,
} from "./recruitMeta";
import {
  CARD_CLASS,
  Chevron,
  DotList,
  Lane,
  MeBadge,
  OverlapBadge,
  PrizeIcon,
  StatusPill,
  TypeTag,
} from "./RecruitUi";

const FillBar = ({ filled, capacity }: { filled: number; capacity: number }) => (
  <div aria-hidden="true" className="mt-[7px] flex h-1.5 gap-0.5">
    {Array.from({ length: capacity }, (_, i) => (
      <i
        key={i}
        className={`flex-1 rounded-sm ${i < filled ? "bg-teamWin" : "bg-surface-chipBorder"}`}
      />
    ))}
  </div>
);

const MyState = ({ item }: { item: RecruitListItem }) => {
  if (item.myEntry) {
    return (
      <>
        <span className="flex items-center gap-1.5 font-bold text-surface-heading">
          <Lane lane={item.myEntry.lane} />
          {seatLabel(item.myEntry)}
          <MeBadge />
        </span>
        {item.myTimeConflicts.length > 0 && <OverlapBadge />}
      </>
    );
  }
  const reason = applyBlockReason(item);
  if (!item.applyBlock || !reason) return null;
  return (
    <Tooltip compact content={reason} className="z-10">
      <span className="flex items-center gap-1.5 font-semibold text-surface-subtle">
        {APPLY_BLOCK_LABEL[item.applyBlock]}
        <svg
          role="img"
          aria-label={reason}
          className="h-3.5 w-3.5 text-surface-muted"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <circle cx="8" cy="8" r="6.2" />
          <path d="M8 7.2v4M8 4.9v.2" />
        </svg>
      </span>
    </Tooltip>
  );
};

const RecruitRow = ({ item }: { item: RecruitListItem }) => {
  const capacity = totalCapacity(item);
  const filled = item.entryCount - item.waitCount;
  const condition = conditionLabel(item.condition);

  return (
    <li
      className={`${CARD_CLASS} relative flex flex-col gap-3 px-4 py-4 transition-colors hover:border-surface-hoverBorder hover:bg-surface-rowHover md:flex-row md:items-center md:gap-5 md:px-5`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <TypeTag>{typeLabel(item)}</TypeTag>
          {/* 링크 영역만 행 전체로 넓혀, 행 안의 툴팁이 링크에 갇히지 않게 한다. */}
          <Link href={`/recruits/${item.id}`}>
            <a className="ml-0.5 min-w-0 truncate rounded text-[15px] font-bold text-surface-heading after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-blueText">
              {item.title}
            </a>
          </Link>
          {item.prize && <PrizeIcon prize={item.prize} recruitType={item.recruitType} />}
        </div>
        <DotList
          className="mt-1.5 text-[12.5px] text-surface-subtle"
          items={condition ? [...formatLabels(item), condition] : formatLabels(item)}
        />
      </div>

      <div className="w-full shrink-0 md:w-[190px]">
        <div className="flex items-center justify-between text-[12.5px]">
          <span className="tabular-nums text-surface-muted">
            <b className="text-sm text-surface-heading">{filled}</b> / {capacity}명
          </span>
          <StatusPill status={item.status} />
        </div>
        <FillBar filled={filled} capacity={capacity} />
        {item.waitCount > 0 && (
          <div className="mt-1.5 text-xs tabular-nums text-surface-muted">
            대기 {item.waitCount}
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1.5 text-[12.5px] empty:hidden md:w-[150px] md:flex-col md:items-end md:empty:flex">
        <MyState item={item} />
      </div>
      <Chevron className="hidden -rotate-90 text-primary3 md:block" />
    </li>
  );
};

export default RecruitRow;
