import { ReactNode } from "react";
import {
  DateMode,
  MONTH_OPTIONS,
  PeriodControls,
  SEASON_OPTIONS,
} from "@/hooks/statistics/usePeriodFilter";

const MODES: { value: DateMode; label: string }[] = [
  { value: "recent", label: "최근" },
  { value: "season", label: "시즌 전적" },
  { value: "range", label: "기간 선택" },
];

const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueText";

const Select = ({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  children: ReactNode;
}) => (
  <div className="relative">
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`h-[42px] cursor-pointer appearance-none rounded-lg border border-surface-cardBorder bg-surface-card pl-3 pr-8 text-base text-primary1 md:text-[13px] transition-colors hover:border-surface-hoverBorder ${FOCUS_RING}`}
    >
      {children}
    </select>
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-surface-muted"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  </div>
);

const seasonOptions = SEASON_OPTIONS.map((season) => (
  <option key={season} value={season}>
    {season} 시즌
  </option>
));
const monthOptions = MONTH_OPTIONS.map((month) => (
  <option key={month} value={month}>
    {month}월
  </option>
));

const PeriodFilter = ({ controls }: { controls: PeriodControls }) => (
  <div className="flex flex-wrap items-center gap-2">
    <div
      role="group"
      aria-label="기간"
      className="inline-flex gap-0.5 rounded-lg border border-surface-cardBorder bg-surface-card p-1"
    >
      {MODES.map((mode) => {
        const active = controls.dateMode === mode.value;
        return (
          <button
            key={mode.value}
            type="button"
            aria-pressed={active}
            onClick={() => controls.setDateMode(mode.value)}
            className={`h-8 whitespace-nowrap rounded-md px-3 text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText ${
              active
                ? "bg-surface-accentBg font-medium text-surface-heading"
                : "text-surface-muted hover:bg-surface-hoverBg hover:text-surface-heading"
            }`}
          >
            {mode.label}
          </button>
        );
      })}
    </div>

    {controls.dateMode === "season" && (
      <Select label="시즌" value={controls.season} onChange={controls.setSeason}>
        {seasonOptions}
      </Select>
    )}

    {controls.dateMode === "range" && (
      <>
        <Select
          label="시즌"
          value={controls.draftRangeSeason}
          onChange={controls.setDraftRangeSeason}
        >
          {seasonOptions}
        </Select>
        <div className="flex items-center gap-1.5">
          <Select
            label="시작 월"
            value={controls.draftFromMonth}
            onChange={(value) => controls.setDraftFromMonth(Number(value))}
          >
            {monthOptions}
          </Select>
          <span className="text-[13px] text-surface-muted">~</span>
          <Select
            label="끝 월"
            value={controls.draftToMonth}
            onChange={(value) => controls.setDraftToMonth(Number(value))}
          >
            {monthOptions}
          </Select>
        </div>
        <button
          type="button"
          onClick={controls.applyRange}
          className={`h-[42px] rounded-lg bg-surface-accent px-4 text-[13px] font-semibold text-white transition-colors hover:bg-surface-accentHover ${FOCUS_RING}`}
        >
          적용
        </button>
      </>
    )}
  </div>
);

export default PeriodFilter;
