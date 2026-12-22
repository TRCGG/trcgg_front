import { RecruitListItem } from "@/data/types/recruit";
import { groupByDay, RecruitTimeSlot } from "./recruitGroups";
import { dateLabel, relativeDay, todayIndex, untilLabel, weekdayOf } from "./recruitTime";
import RecruitRow from "./RecruitRow";

interface SlotProps {
  heading: string;
  caption: string;
  marker: string;
  items: RecruitListItem[];
}

const Slot = ({ heading, caption, marker, items }: SlotProps) => (
  <div className="relative mb-3 md:grid md:grid-cols-[96px_36px_minmax(0,1fr)]">
    <div className="mb-2 flex items-baseline gap-2 md:mb-0 md:block md:pt-3.5 md:text-right">
      <b className="text-lg font-extrabold tabular-nums tracking-[-0.01em] text-surface-heading md:block md:text-xl">
        {heading}
      </b>
      <span className="text-xs text-surface-muted md:mt-[3px] md:block">{caption}</span>
    </div>
    <div aria-hidden="true" className="relative z-[1] hidden justify-center pt-[22px] md:flex">
      <i className={`h-3 w-3 border-2 bg-page-bg ${marker}`} />
    </div>
    <ul className="flex min-w-0 flex-col gap-2">
      {items.map((item) => (
        <RecruitRow key={item.id} item={item} />
      ))}
    </ul>
  </div>
);

interface Props {
  items: RecruitListItem[];
  now: number;
  closed: boolean;
}

const RecruitTimeline = ({ items, now, closed }: Props) => {
  const slotCaption = (slot: RecruitTimeSlot, dayIndex: number) =>
    !closed && dayIndex <= todayIndex(now)
      ? untilLabel(slot.startDate, now)
      : `${weekdayOf(dayIndex)}요일`;

  return (
    <div>
      {groupByDay(items, now, closed).map(({ dayIndex, mobasi, slots }) => (
        <section key={dayIndex} className="mt-6 first:mt-0">
          <h2 className="mb-3.5 flex items-baseline gap-2 border-b border-surface-rowLine pb-2.5">
            <span className="text-[15px] font-bold text-surface-heading">
              {relativeDay(dayIndex, now)}
            </span>
            <span className="text-[12.5px] text-surface-muted">{dateLabel(dayIndex)}</span>
          </h2>
          {mobasi.length > 0 && (
            <Slot
              heading="모바시"
              caption={closed ? "종료됨" : "모이면 시작"}
              marker="rounded-[3px] border-surface-muted"
              items={mobasi}
            />
          )}
          {slots.length > 0 && (
            <div className="relative before:absolute before:bottom-2 before:left-[113px] before:top-2 before:hidden before:w-0.5 before:bg-surface-cardBorder md:before:block">
              {slots.map((slot) => (
                <Slot
                  key={slot.time}
                  heading={slot.time}
                  caption={slotCaption(slot, dayIndex)}
                  marker="rounded-full border-teamWin"
                  items={slot.items}
                />
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
};

export default RecruitTimeline;
