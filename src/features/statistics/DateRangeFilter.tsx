import React, { useState } from "react";
import { DatePreset } from "@/services/statistics";

const now = new Date();
const CURRENT_YEAR = now.getFullYear();
const START_YEAR = 2024;
const SEASON_OPTIONS = Array.from({ length: CURRENT_YEAR - START_YEAR + 1 }, (_, i) =>
  String(START_YEAR + i)
);

// 옆의 PositionFilter(높이 40px, 카드 톤)와 한 줄에 놓이므로 높이·테두리·글자 크기를 맞춘다.
const SELECT_CLASS =
  "h-10 cursor-pointer appearance-none rounded-lg border border-surface-cardBorder bg-surface-card pl-3 pr-8 text-base text-primary1 md:text-[13px] transition-colors hover:border-surface-hoverBorder focus:outline-none focus-visible:border-blueText";

// 최근 / 시즌 전적만 제공 (기간 선택 제외)
type DateMode = "recent" | "season";

const DATE_LABELS: Record<DateMode, string> = {
  recent: "최근",
  season: "시즌 전적",
};

export interface DateRangeValue {
  datePreset: DatePreset;
  season?: string;
  fromMonth?: number;
  toMonth?: number;
}

interface Props {
  onChange: (value: DateRangeValue) => void;
  className?: string;
}

const ChevronDown = () => (
  <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
    <svg
      className="h-3 w-3 text-surface-muted"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  </div>
);

const DateRangeFilter = ({ onChange, className }: Props) => {
  const [dateMode, setDateMode] = useState<DateMode>("recent");
  const [selectedSeason, setSelectedSeason] = useState(String(CURRENT_YEAR));

  const handleModeChange = (mode: DateMode) => {
    setDateMode(mode);
    if (mode === "recent") onChange({ datePreset: "recent" });
    else onChange({ datePreset: "season", season: selectedSeason });
  };

  const handleSeasonChange = (season: string) => {
    setSelectedSeason(season);
    onChange({ datePreset: "season", season });
  };

  return (
    <div className={`flex flex-wrap items-center gap-3 ${className || ""}`}>
      {/* 최근 / 시즌 토글 */}
      <div
        role="group"
        aria-label="기간"
        className="flex gap-0.5 rounded-lg border border-surface-cardBorder bg-surface-card p-1"
      >
        {(["recent", "season"] as DateMode[]).map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={dateMode === mode}
            onClick={() => handleModeChange(mode)}
            className={`flex h-8 items-center whitespace-nowrap rounded-md px-3 text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText ${
              dateMode === mode
                ? "bg-surface-accentBg font-medium text-surface-heading"
                : "text-surface-muted hover:bg-surface-hoverBg hover:text-surface-heading"
            }`}
          >
            {DATE_LABELS[mode]}
          </button>
        ))}
      </div>

      {/* 시즌 전적 - 시즌 선택 */}
      {dateMode === "season" && (
        <>
          <div className="hidden h-5 w-px bg-surface-cardBorder sm:block" />
          <div className="relative">
            <select
              value={selectedSeason}
              onChange={(e) => handleSeasonChange(e.target.value)}
              className={SELECT_CLASS}
            >
              {SEASON_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s} 시즌
                </option>
              ))}
            </select>
            <ChevronDown />
          </div>
        </>
      )}
    </div>
  );
};

export default DateRangeFilter;
