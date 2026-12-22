import {
  ClipboardEvent,
  FocusEvent,
  KeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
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
import { FOCUS_RING } from "./RecruitUi";

const PART_CLASS = "h-full w-full min-w-0 bg-transparent tabular-nums outline-none";

const SEPARATOR = /[:;.시\s]/;

const pad = (part: string) => part.padStart(2, "0");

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

/** ":"를 고정해 두고 시와 분을 이어서 친다. 30분 단위 목록에서 골라도 된다. */
export const TimeInput = ({ label, day, value, now, onChange }: TimeInputProps) => {
  const [savedHour, savedMinute] = value.split(":");
  const [hour, setHour] = useState(savedHour);
  const [minute, setMinute] = useState(savedMinute);
  const [isOpen, setIsOpen] = useState(false);
  const hourRef = useRef<HTMLInputElement>(null);
  const minuteRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();

  const typed = hour.length === 2 && minute.length === 2 ? `${hour}:${minute}` : value;
  const options = timeOptions().filter((time) => new Date(toIso(day, time)).getTime() > now);
  // 목록에 없는 시각이면 바로 다음 시각을 보여 준다.
  const near = options.find((time) => time >= typed);
  const showsList = isOpen && options.length > 0;

  useEffect(() => {
    setHour(savedHour);
    setMinute(savedMinute);
  }, [savedHour, savedMinute]);

  useEffect(() => {
    const list = listRef.current;
    const option = list?.querySelector<HTMLElement>("[data-near]");
    if (list && option) list.scrollTop = option.offsetTop - list.clientHeight / 2 + 18;
  }, [showsList, near]);

  /** 꽉 찬 칸에는 더 칠 수 없으므로, 값이 바뀐 뒤에도 바로 덮어쓰게 선택해 둔다. */
  const reselect = () =>
    requestAnimationFrame(() => {
      const input = [hourRef.current, minuteRef.current].find(
        (part) => part && part === document.activeElement
      );
      input?.select();
    });

  const commit = (time: string) => {
    const [nextHour, nextMinute] = time.split(":");
    setHour(nextHour);
    setMinute(nextMinute);
    if (time !== value) onChange(time);
    reselect();
  };

  /** 덜 친 칸을 채운다. 시를 비웠으면 원래 시로 되돌린다. */
  const finish = () => {
    if (!hour && !minute) commit(value);
    else commit(`${hour ? pad(hour) : savedHour}:${pad(minute)}`);
  };

  const changeHour = (text: string) => {
    const digits = text.replace(/\D/g, "");
    if (text && !digits) {
      if (SEPARATOR.test(text)) minuteRef.current?.focus();
      else reselect();
      return;
    }
    setIsOpen(true);
    if (digits.length === 2 && Number(digits) > 23) {
      // 24~29시는 없으므로 앞자리만 시로 보고 뒷자리는 분으로 넘긴다.
      setHour(pad(digits[0]));
      setMinute(digits[1]);
      minuteRef.current?.focus();
      return;
    }
    // 3~9로 시작하는 두 자리 시는 없다. 폰 숫자 키패드에는 ":"가 없어 바로 넘겨 준다.
    const isDone = digits !== text || digits.length === 2 || Number(digits) > 2;
    setHour(isDone ? pad(digits) : digits);
    if (isDone) minuteRef.current?.focus();
  };

  const changeMinute = (text: string) => {
    const digits = text.replace(/\D/g, "");
    if (text && !digits) {
      reselect();
      return;
    }
    setIsOpen(true);
    const isDone = digits.length === 2 || Number(digits) > 5;
    if (!isDone) {
      setMinute(digits);
      return;
    }
    const next = Number(digits) > 59 ? digits[1] : digits;
    commit(`${hour ? pad(hour) : savedHour}:${pad(next)}`);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const { selectionStart, selectionEnd, value: text } = e.currentTarget;
    const isHour = e.currentTarget === hourRef.current;
    if (e.key.length === 1 && !/\d/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      if (isHour && SEPARATOR.test(e.key)) {
        if (hour) setHour(pad(hour));
        minuteRef.current?.focus();
      }
    } else if (e.key === "Enter") {
      // 시각을 확정하는 Enter가 모집까지 올려 버리지 않게 한다.
      e.preventDefault();
      finish();
      setIsOpen(false);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setIsOpen(true);
      const next =
        e.key === "ArrowDown"
          ? options.find((time) => time > typed)
          : [...options].reverse().find((time) => time < typed);
      if (next) commit(next);
    } else if (isHour && e.key === "ArrowRight" && selectionEnd === text.length) {
      e.preventDefault();
      minuteRef.current?.focus();
    } else if (
      !isHour &&
      ((e.key === "ArrowLeft" && selectionStart === 0) || (e.key === "Backspace" && !text))
    ) {
      e.preventDefault();
      hourRef.current?.focus();
    }
  };

  const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget)) return;
    finish();
    setIsOpen(false);
  };

  const partProps = {
    role: "combobox",
    "aria-expanded": showsList,
    "aria-controls": `${id}-list`,
    inputMode: "numeric" as const,
    autoComplete: "off",
    maxLength: 2,
    onFocus: (e: FocusEvent<HTMLInputElement>) => {
      e.target.select();
      setIsOpen(true);
    },
    onClick: (e: { currentTarget: HTMLInputElement }) => {
      e.currentTarget.select();
      setIsOpen(true);
    },
    onKeyDown: handleKeyDown,
    onPaste: (e: ClipboardEvent<HTMLInputElement>) => {
      const text = e.clipboardData.getData("text").trim();
      e.preventDefault();
      if (/^\d{1,2}$/.test(text)) {
        if (e.currentTarget === hourRef.current) changeHour(text);
        else changeMinute(text);
        return;
      }
      const pasted = parseTime(text);
      if (pasted) commit(pasted);
    },
  };

  return (
    <div className="relative w-[130px] shrink-0" onBlur={handleBlur}>
      <div
        role="group"
        aria-label={label}
        className="flex h-10 items-center rounded-lg border border-surface-cardBorder bg-surface-field text-base text-surface-heading focus-within:border-surface-hoverBorder md:text-[13.5px]"
      >
        <input
          {...partProps}
          ref={hourRef}
          aria-label={`${label} 시`}
          value={hour}
          onChange={(e) => changeHour(e.target.value)}
          className={`${PART_CLASS} pr-1 text-right`}
        />
        <span aria-hidden="true">:</span>
        <input
          {...partProps}
          ref={minuteRef}
          aria-label={`${label} 분`}
          value={minute}
          onChange={(e) => changeMinute(e.target.value)}
          className={`${PART_CLASS} pl-1`}
        />
      </div>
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
              className={`flex h-9 cursor-pointer items-center justify-center rounded-md text-[13.5px] font-semibold tabular-nums transition-colors ${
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
  );
};
