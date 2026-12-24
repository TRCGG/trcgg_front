import { useMemo, useState } from "react";
import LoadError from "@/components/ui/LoadError";
import { ClanActivity } from "@/data/types/leaderboard";

interface Props {
  activity: ClanActivity | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  /** buildRecentDays()의 결과 */
  days: string[];
  showsDates: boolean;
}

const RECENT_DAYS = 30;
/** 모바일은 31개 막대가 너무 가늘어 최근 2주만 그린다. */
const MOBILE_DAYS = 14;

const toDateKey = (dt: Date) =>
  `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
    dt.getDate()
  ).padStart(2, "0")}`;

// 백엔드의 recent는 NOW() - 30일이라 양 끝 날짜가 걸쳐 31개 날짜에 경기가 찍힐 수 있다.
export const buildRecentDays = (today: Date): string[] =>
  Array.from({ length: RECENT_DAYS + 1 }, (_, i) => {
    const dt = new Date(today.getFullYear(), today.getMonth(), today.getDate() - RECENT_DAYS + i);
    return toDateKey(dt);
  });

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

const parseDay = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const shortLabel = (date: string) => {
  const dt = parseDay(date);
  return `${dt.getMonth() + 1}/${dt.getDate()}`;
};
const longLabel = (date: string) => {
  const dt = parseDay(date);
  return `${dt.getMonth() + 1}월 ${dt.getDate()}일 (${WEEKDAYS[dt.getDay()]})`;
};

const ActivityHero = ({ activity, isLoading, isError, onRetry, days, showsDates }: Props) => {
  const [hovered, setHovered] = useState(-1);

  const chart = useMemo(() => {
    const byDate = new Map(activity?.dailyMatches.map((d) => [d.date, d.matchCount]) ?? []);
    const counts = days.map((date) => byDate.get(date) ?? 0);
    const max = Math.max(1, ...counts);
    const peakIndex = counts.indexOf(Math.max(...counts));
    const avg = (activity?.totalMatches ?? 0) / RECENT_DAYS;
    return { counts, max, peakIndex, avg };
  }, [activity, days]);

  const last = days.length - 1;
  const tickIndexes = [0, Math.round(last / 3), Math.round((last * 2) / 3), last];
  const mobileStart = Math.max(0, days.length - MOBILE_DAYS);
  const mobileTickIndexes = [mobileStart, Math.round((mobileStart + last) / 2), last];
  const hasPeak = !!activity && activity.totalMatches > 0;
  const avgText = `${chart.avg.toFixed(1)}경기`;
  const peakText = `${chart.counts[chart.peakIndex]}경기 (${shortLabel(days[chart.peakIndex])})`;

  const barClass = (i: number, count: number, isPeak: boolean) => {
    if (hovered === i) return "bg-blueText";
    if (count === 0) return "bg-surface-chipBorder";
    if (hovered >= 0) return isPeak ? "bg-leaderboard-barPeakDim" : "bg-leaderboard-barDim";
    return isPeak
      ? "bg-gradient-to-t from-[theme(colors.blueText/0.55)] to-blueText"
      : "bg-gradient-to-t from-[theme(colors.blueButton/0.5)] to-blueButton";
  };

  // 양 끝 막대의 툴팁은 가운데 정렬하면 카드 밖으로 나가, 막대 바깥쪽 끝에 맞춘다.
  const tooltipAlign = (i: number) => {
    if (i < 2) return "left-0";
    if (last - i < 2) return "right-0";
    // 모바일에서만 왼쪽 끝이 되는 막대
    if (i - mobileStart < 2 && i >= mobileStart) return "left-0 md:left-1/2 md:-translate-x-1/2";
    return "left-1/2 -translate-x-1/2";
  };

  if (isError) {
    return (
      <div className="flex items-center justify-center h-[220px] mt-4 rounded-xl border border-surface-cardBorder bg-surface-card">
        <LoadError message="내전 기록을 불러오지 못했어요" onRetry={onRetry} />
      </div>
    );
  }

  const blue = activity?.sideWinRates.blue.winRate ?? 0;
  const red = activity?.sideWinRates.red.winRate ?? 0;

  return (
    <div className="flex flex-col md:flex-row gap-6 md:gap-0 mt-4 p-6 md:py-0 md:pl-7 md:pr-6 md:h-[180px] rounded-xl border border-surface-cardBorder bg-surface-card">
      <div className="flex flex-col justify-between md:w-[280px] md:shrink-0 md:py-6">
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] text-surface-muted">총 경기</span>
          <span className="text-[40px] md:text-[44px] leading-none font-semibold tracking-[-1px] text-surface-heading tabular-nums">
            {isLoading ? "-" : activity?.totalMatches.toLocaleString()}
          </span>
        </div>
        <div className="flex flex-wrap gap-x-7 gap-y-1 mt-4 md:mt-0 text-[13px] text-surface-muted">
          <span>
            참여 멤버{" "}
            <b className="font-semibold text-surface-heading">
              {isLoading ? "-" : `${activity?.totalPlayers}명`}
            </b>
          </span>
          <span>
            진영 승률 <b className="font-semibold text-teamWin">블루 {blue.toFixed(1)}%</b>
            <span className="text-primary3"> · </span>
            <b className="font-semibold text-teamLoss">레드 {red.toFixed(1)}%</b>
          </span>
        </div>
      </div>

      <div className="flex-1 min-w-0 flex flex-col md:pt-[22px] md:pb-5">
        <div className="flex items-baseline gap-3.5 text-xs text-surface-muted">
          <span className="mr-auto flex items-baseline gap-2">
            <span className="text-[13px] font-semibold text-surface-heading">일별 경기 수</span>
            <span className="md:hidden">최근 {MOBILE_DAYS}일</span>
          </span>
          <span className="hidden md:inline">
            평균 <b className="font-semibold text-primary1">{avgText}</b>
          </span>
          {hasPeak && (
            <span className="hidden md:inline">
              최다 <b className="font-semibold text-blueText">{peakText}</b>
            </span>
          )}
        </div>

        <div className="relative flex-1 min-h-[120px] mt-4">
          {["bottom-1/4", "bottom-1/2", "bottom-3/4"].map((pos) => (
            <div
              key={pos}
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 border-t border-surface-rowLine ${pos}`}
            />
          ))}
          <div
            className="absolute inset-x-0 border-t border-dashed border-primary1/25 pointer-events-none"
            style={{ bottom: `${(chart.avg / chart.max) * 100}%` }}
          />
          <div
            className="absolute inset-0 flex items-end gap-[5px]"
            onMouseLeave={() => setHovered(-1)}
          >
            {days.map((date, i) => {
              const count = chart.counts[i];
              const ratio = count / chart.max;
              // 경기가 없는 날은 높이 대신 얇은 회색 선으로 '0'을 보여 준다.
              const height = count === 0 ? "2px" : `${Math.max(4, ratio * 100).toFixed(1)}%`;
              return (
                <div
                  key={date}
                  className={`relative h-full flex-1 items-end rounded-sm transition-colors ${
                    i < mobileStart ? "hidden md:flex" : "flex"
                  } ${hovered === i ? "bg-surface-rowHover" : ""}`}
                  onMouseEnter={() => setHovered(i)}
                >
                  <div
                    className={`w-full rounded-t-[3px] transition-colors ${barClass(i, count, ratio > 0.75)}`}
                    style={{ height }}
                  />
                  {hovered === i && (
                    <div
                      className={`absolute z-10 flex ${tooltipAlign(i)} flex-col items-center gap-0.5 whitespace-nowrap rounded-lg border border-surface-toastBorder bg-surface-toast px-2.5 py-1.5 shadow-[0_8px_24px_theme(colors.black/0.45)] pointer-events-none`}
                      style={{ bottom: `calc(${height} + 8px)` }}
                    >
                      <span className="text-[11px] text-surface-muted">{longLabel(date)}</span>
                      <span className="text-sm font-semibold text-surface-heading">
                        {count}경기
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div
          className={`mt-1.5 hidden justify-between text-[11px] text-surface-muted md:flex ${showsDates ? "" : "invisible"}`}
        >
          {tickIndexes.map((i) => (
            <span key={i}>{shortLabel(days[i])}</span>
          ))}
        </div>
        <div
          className={`mt-1.5 flex justify-between text-[11px] text-surface-muted md:hidden ${showsDates ? "" : "invisible"}`}
        >
          {mobileTickIndexes.map((i) => (
            <span key={i}>{shortLabel(days[i])}</span>
          ))}
        </div>
        <p className="mt-3 text-xs text-surface-muted md:hidden">
          평균 <b className="font-semibold text-primary1">{avgText}</b>
          {hasPeak && (
            <>
              {" · "}최다 <b className="font-semibold text-blueText">{peakText}</b>
            </>
          )}
        </p>
      </div>
    </div>
  );
};

export default ActivityHero;
