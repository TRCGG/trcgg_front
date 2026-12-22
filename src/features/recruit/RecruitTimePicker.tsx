import { KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import {
  dateLabel,
  dayOfMonth,
  parseTime,
  relativeDay,
  timeOptions,
  todayIndex,
  toIso,
  weekdayOf,
} from "./recruitTime";
import { FIELD_CLASS, FOCUS_RING } from "./RecruitUi";

const INVALID_TIME = "2130 또는 21:30처럼 입력해 주세요.";

interface DayStripProps {
  days: number[];
  value: number;
  now: number;
  onChange: (day: number) => void;
}

export const DayStrip = ({ days, value, now, onChange }: DayStripProps) => {
  const today = todayIndex(now);
  return (
    <div
      role="group"
      aria-label="날짜"
      className="grid w-full max-w-[460px] grid-cols-7 gap-0.5 rounded-[10px] border border-surface-cardBorder bg-surface-field p-[3px]"
    >
      {days.map((day) => {
        const active = day === value;
        return (
          <button
            key={day}
            type="button"
            aria-pressed={active}
            aria-label={dateLabel(day)}
            onClick={() => onChange(day)}
            className={`flex h-[50px] flex-col items-center justify-center rounded-lg transition-colors ${FOCUS_RING} ${
              active
                ? "bg-surface-accentBg text-surface-heading"
                : "text-surface-subtle hover:text-surface-heading"
            }`}
          >
            <span className="text-[11px] text-surface-muted">
              {day - today < 2 ? relativeDay(day, now) : weekdayOf(day)}
            </span>
            <span className="text-sm font-semibold tabular-nums">{dayOfMonth(day)}</span>
          </button>
        );
      })}
    </div>
  );
};

interface TimeInputProps {
  label: string;
  day: number;
  /** HH:mm */
  value: string;
  now: number;
  onChange: (time: string) => void;
}

/** 1분 단위로 직접 입력하거나 30분 단위 목록에서 고른다. */
export const TimeInput = ({ label, day, value, now, onChange }: TimeInputProps) => {
  const [text, setText] = useState(value);
  const [isEditing, setIsEditing] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();

  const typed = parseTime(text);
  const isInvalid = typed === null;
  const options = timeOptions().filter((time) => new Date(toIso(day, time)).getTime() > now);
  // 목록에 없는 시각이면 바로 다음 시각을 보여 준다.
  const near = options.find((time) => time >= (typed ?? value));
  const showsList = isOpen && options.length > 0;

  useEffect(() => setText(value), [value]);

  // 읽을 수 없는 시각이 남아 있으면 브라우저가 폼 제출을 막고 이 칸으로 옮겨 준다.
  useEffect(() => {
    inputRef.current?.setCustomValidity(isInvalid ? INVALID_TIME : "");
  }, [isInvalid]);

  useEffect(() => {
    const list = listRef.current;
    const option = list?.querySelector<HTMLElement>("[data-near]");
    if (list && option) list.scrollTop = option.offsetTop - list.clientHeight / 2 + 18;
  }, [showsList, near]);

  const commit = (time: string | null) => {
    if (!time) return;
    setText(time);
    onChange(time);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      // 시각을 확정하는 Enter가 모집까지 올려 버리지 않게 한다.
      e.preventDefault();
      commit(typed);
      setIsOpen(false);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setIsOpen(true);
      const from = typed ?? value;
      commit(
        (e.key === "ArrowDown"
          ? options.find((time) => time > from)
          : [...options].reverse().find((time) => time < from)) ?? null
      );
    }
  };

  return (
    <div className="w-[130px] shrink-0">
      <div className="relative">
        <input
          ref={inputRef}
          role="combobox"
          aria-label={label}
          aria-expanded={showsList}
          aria-controls={`${id}-list`}
          aria-invalid={isInvalid && !isEditing}
          aria-describedby={isInvalid && !isEditing ? `${id}-error` : undefined}
          inputMode="numeric"
          autoComplete="off"
          maxLength={8}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setIsOpen(true);
          }}
          onFocus={(e) => {
            e.target.select();
            setIsEditing(true);
            setIsOpen(true);
          }}
          onClick={() => setIsOpen(true)}
          onBlur={() => {
            commit(typed);
            setIsEditing(false);
            setIsOpen(false);
          }}
          onKeyDown={handleKeyDown}
          className={`${FIELD_CLASS} w-full tabular-nums`}
        />
        {showsList && (
          <ul
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            aria-label={label}
            // Chrome은 스크롤되는 목록에도 Tab을 멈춰, 목록이 닫힐 때 포커스가 사라진다.
            tabIndex={-1}
            // 목록을 눌러도 입력칸의 포커스가 빠지지 않아야 누르기 전에 닫히지 않는다.
            onMouseDown={(e) => e.preventDefault()}
            className="absolute left-0 top-full z-20 mt-1.5 max-h-[216px] w-full overflow-y-auto rounded-lg border border-surface-chipBorder bg-surface-chip p-1 shadow-[0_12px_32px_theme(colors.black/0.45)]"
          >
            {options.map((time) => (
              // 키보드는 입력칸의 위·아래 화살표로 고른다.
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events
              <li
                key={time}
                role="option"
                aria-selected={time === typed}
                data-near={time === near ? "" : undefined}
                onClick={() => {
                  commit(time);
                  setIsOpen(false);
                }}
                className={`flex h-9 cursor-pointer items-center rounded-md px-2.5 text-[13.5px] font-semibold tabular-nums transition-colors ${
                  time === typed
                    ? "bg-surface-accentBg text-surface-heading"
                    : "text-surface-subtle hover:bg-surface-hoverBg hover:text-surface-heading"
                }`}
              >
                {time}
              </li>
            ))}
          </ul>
        )}
      </div>
      {isInvalid && !isEditing && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 whitespace-nowrap text-[13px] text-redText"
        >
          {INVALID_TIME}
        </p>
      )}
    </div>
  );
};
