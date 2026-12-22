import { dateLabel, dayOfMonth, relativeDay, todayIndex, toIso, weekdayOf } from "./recruitTime";
import { FOCUS_RING } from "./RecruitUi";

const HALF_DAY = 12;
const HOURS = Array.from({ length: HALF_DAY }, (_, i) => i);
const MINUTES = ["00", "30"];

const pad = (n: number) => String(n).padStart(2, "0");

const cellClass = (active: boolean) =>
  `rounded-lg text-[13px] font-semibold tabular-nums transition-colors ${FOCUS_RING} ${
    active
      ? "bg-surface-accent text-white"
      : "text-primary1 hover:enabled:bg-surface-hoverBg hover:enabled:text-surface-heading disabled:cursor-not-allowed disabled:opacity-30"
  }`;

interface DayStripProps {
  days: number[];
  value: number;
  now: number;
  onChange: (day: number) => void;
}

export const DayStrip = ({ days, value, now, onChange }: DayStripProps) => {
  const today = todayIndex(now);
  return (
    <div role="group" aria-label="날짜" className="grid grid-cols-7 gap-1">
      {days.map((day) => {
        const active = day === value;
        return (
          <button
            key={day}
            type="button"
            aria-pressed={active}
            aria-label={dateLabel(day)}
            onClick={() => onChange(day)}
            className={`flex h-14 flex-col items-center justify-center gap-0.5 ${cellClass(active)}`}
          >
            <span
              className={`text-[11.5px] font-medium ${active ? "text-white" : "text-surface-muted"}`}
            >
              {day - today < 2 ? relativeDay(day, now) : weekdayOf(day)}
            </span>
            <span className="text-base font-bold">{dayOfMonth(day)}</span>
          </button>
        );
      })}
    </div>
  );
};

interface TimePickerProps {
  label: string;
  day: number;
  /** HH:mm */
  value: string;
  now: number;
  onChange: (time: string) => void;
}

/** 30분 단위로 고른다. 이미 지난 시각은 고를 수 없다. */
export const TimePicker = ({ label, day, value, now, onChange }: TimePickerProps) => {
  const [hourText, minute] = value.split(":");
  const hour = Number(hourText);
  const isAfternoon = hour >= HALF_DAY;
  // 다른 단위로 저장된 시각을 고칠 때 값이 사라지지 않게 끼워 넣는다.
  const minutes = MINUTES.includes(minute) ? MINUTES : [...MINUTES, minute].sort();
  const lastMinute = minutes[minutes.length - 1];

  const isPast = (time: string) => new Date(toIso(day, time)).getTime() <= now;
  const pickHour = (next: number) => {
    const time = `${pad(next)}:${minute}`;
    onChange(isPast(time) ? `${pad(next)}:${lastMinute}` : time);
  };
  const pickHalf = (afternoon: boolean) => {
    const offset = afternoon ? HALF_DAY : 0;
    const moved = `${pad((hour % HALF_DAY) + offset)}:${minute}`;
    const times = HOURS.flatMap((h) => MINUTES.map((m) => `${pad(h + offset)}:${m}`));
    // 옮긴 시각이 지났으면 그 반나절에서 고를 수 있는 가장 이른 시각으로 맞춘다.
    onChange(isPast(moved) ? (times.find((time) => !isPast(time)) ?? moved) : moved);
  };

  return (
    <div
      role="group"
      aria-label={label}
      className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-[60px_minmax(0,1fr)_60px] sm:gap-x-3"
    >
      <div className="grid grid-cols-2 gap-1 sm:grid-cols-1">
        {[false, true].map((afternoon) => (
          <button
            key={String(afternoon)}
            type="button"
            aria-pressed={afternoon === isAfternoon}
            disabled={afternoon !== isAfternoon && isPast(afternoon ? "23:30" : "11:30")}
            onClick={() => pickHalf(afternoon)}
            className={`h-9 ${cellClass(afternoon === isAfternoon)}`}
          >
            {afternoon ? "오후" : "오전"}
          </button>
        ))}
      </div>
      <div className="order-last col-span-2 grid grid-cols-6 gap-1 border-t border-surface-rowLine pt-2 sm:order-none sm:col-span-1 sm:border-x sm:border-t-0 sm:px-3 sm:pt-0">
        {HOURS.map((offset) => {
          const next = offset + (isAfternoon ? HALF_DAY : 0);
          const active = next === hour;
          return (
            <button
              key={next}
              type="button"
              aria-pressed={active}
              disabled={!active && isPast(`${pad(next)}:${lastMinute}`)}
              onClick={() => pickHour(next)}
              className={`h-9 ${cellClass(active)}`}
            >
              {next}시
            </button>
          );
        })}
      </div>
      <div className="grid auto-cols-fr grid-flow-col gap-1 sm:grid-flow-row">
        {minutes.map((option) => {
          const active = option === minute;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              disabled={!active && isPast(`${hourText}:${option}`)}
              onClick={() => onChange(`${hourText}:${option}`)}
              className={`h-9 ${cellClass(active)}`}
            >
              {option}분
            </button>
          );
        })}
      </div>
    </div>
  );
};
