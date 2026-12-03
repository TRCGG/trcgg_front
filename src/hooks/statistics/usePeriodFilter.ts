import { useState } from "react";

export type DateMode = "recent" | "season" | "range";

const now = new Date();
const CURRENT_YEAR = now.getFullYear();
const CURRENT_MONTH = now.getMonth() + 1;
const START_YEAR = 2024;

export const SEASON_OPTIONS = Array.from({ length: CURRENT_YEAR - START_YEAR + 1 }, (_, i) =>
  String(START_YEAR + i)
);
export const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => i + 1);

/** 유저·챔피언 분석이 함께 쓰는 기간 선택 상태. 기간 선택은 '적용'을 눌러야 조회에 반영된다. */
const usePeriodFilter = () => {
  const [dateMode, setDateMode] = useState<DateMode>("recent");
  const [season, setSeason] = useState(String(CURRENT_YEAR));
  const [draftRangeSeason, setDraftRangeSeason] = useState(String(CURRENT_YEAR));
  const [draftFromMonth, setDraftFromMonth] = useState(1);
  const [draftToMonth, setDraftToMonth] = useState(CURRENT_MONTH);
  const [appliedRange, setAppliedRange] = useState({
    season: String(CURRENT_YEAR),
    fromMonth: 1,
    toMonth: CURRENT_MONTH,
  });

  const applyRange = () => {
    const from = Math.min(draftFromMonth, draftToMonth);
    const to = Math.max(draftFromMonth, draftToMonth);
    setDraftFromMonth(from);
    setDraftToMonth(to);
    setAppliedRange({ season: draftRangeSeason, fromMonth: from, toMonth: to });
  };

  let querySeason: string | undefined;
  if (dateMode === "season") querySeason = season;
  else if (dateMode === "range") querySeason = appliedRange.season;

  return {
    query: {
      dateMode,
      season: querySeason,
      fromMonth: dateMode === "range" ? appliedRange.fromMonth : undefined,
      toMonth: dateMode === "range" ? appliedRange.toMonth : undefined,
    },
    controls: {
      dateMode,
      setDateMode,
      season,
      setSeason,
      draftRangeSeason,
      setDraftRangeSeason,
      draftFromMonth,
      setDraftFromMonth,
      draftToMonth,
      setDraftToMonth,
      applyRange,
    },
  };
};

export type PeriodControls = ReturnType<typeof usePeriodFilter>["controls"];

export default usePeriodFilter;
