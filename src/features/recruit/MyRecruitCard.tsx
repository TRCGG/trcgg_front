import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import useClickOutside from "@/hooks/common/useClickOutside";
import { RecruitListItem } from "@/data/types/recruit";
import { myRecruits } from "./recruitGroups";
import { seatLabel } from "./recruitMeta";
import {
  dayIndexOf,
  dayTimeLabel,
  minutesUntil,
  relativeDay,
  timeOf,
  untilLabel,
} from "./recruitTime";
import { buttonClass, Chevron, Lane, OverlapBadge } from "./RecruitUi";

const Seat = ({ item }: { item: RecruitListItem }) =>
  item.myEntry ? (
    <span className="inline-flex shrink-0 items-center gap-1 text-[13px] text-surface-subtle">
      <Lane lane={item.myEntry.lane} size={13} />
      {seatLabel(item.myEntry)}
    </span>
  ) : null;

/** 가장 가까운 내 모집 하나를 크게, 나머지는 펼쳐서 보여 준다. */
const MyRecruitCard = ({ items, now }: { items: RecruitListItem[]; now: number }) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(rootRef, close);

  const mine = myRecruits(items);
  if (mine.length === 0) return null;

  const next =
    mine.find((item) => item.startDate && minutesUntil(item.startDate, now) > 0) ?? mine[0];
  const overlapCount = mine.filter((item) => item.myTimeConflicts.length > 0).length;

  return (
    <div
      ref={rootRef}
      className="relative mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[10px] border border-cardBorder bg-darkBg1 py-3 pl-[18px] pr-3"
    >
      <div className="w-16 shrink-0">
        <b className="block text-xl font-bold leading-tight tabular-nums text-surface-heading">
          {next.startDate ? timeOf(next.startDate) : "모바시"}
        </b>
        <span className="text-xs text-primary2">
          {next.startDate ? relativeDay(dayIndexOf(next.startDate), now) : "모이면 시작"}
        </span>
      </div>
      <div className="min-w-0 flex-1 border-l border-cardBorder pl-4">
        <div className="text-xs text-surface-muted">
          내 다음 모집{next.startDate && ` · ${untilLabel(next.startDate, now)}`}
        </div>
        <div className="flex flex-wrap items-center gap-x-2.5">
          <Link href={`/recruits/${next.id}`}>
            <a className="min-w-0 truncate text-[15px] font-bold text-surface-heading hover:underline">
              {next.title}
            </a>
          </Link>
          <Seat item={next} />
        </div>
      </div>
      <div className="flex w-full items-center justify-between gap-3.5 sm:w-auto">
        {overlapCount > 0 && (
          <span className="inline-flex items-center gap-1.5 text-[12.5px] text-redText">
            <i aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-redText" />
            시간이 겹치는 신청 {overlapCount}개
          </span>
        )}
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className={buttonClass("ghost", "sm")}
        >
          내 신청 {mine.length}개
          <Chevron className={open ? "rotate-180" : ""} />
        </button>
      </div>

      {open && (
        <ul className="absolute right-0 top-full z-30 mt-2 w-[520px] max-w-full rounded-xl border border-surface-chipBorder bg-surface-card py-1.5 shadow-[0_16px_40px_theme(colors.black/0.5)]">
          {mine.map((item) => (
            <li key={item.id} className="border-b border-surface-rowLine last:border-b-0">
              <Link href={`/recruits/${item.id}`}>
                <a className="flex flex-wrap items-center gap-x-2.5 gap-y-1 px-4 py-[11px] text-[13px] transition-colors hover:bg-surface-hoverBg">
                  <b className="w-24 shrink-0 tabular-nums text-surface-accentText">
                    {item.startDate ? dayTimeLabel(item.startDate, now) : "모바시"}
                  </b>
                  <span className="min-w-0 truncate font-semibold text-surface-heading">
                    {item.title}
                  </span>
                  <Seat item={item} />
                  {item.myTimeConflicts.length > 0 && (
                    <span className="ml-auto">
                      <OverlapBadge />
                    </span>
                  )}
                </a>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MyRecruitCard;
