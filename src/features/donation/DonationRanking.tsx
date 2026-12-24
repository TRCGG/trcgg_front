"use client";

import { useEffect, useState } from "react";
import useDonationRanking from "@/hooks/donation/useDonationRanking";
import LoadError from "@/components/ui/LoadError";
import SkeletonBar from "@/components/ui/SkeletonBar";
import { RankingSkeleton } from "@/features/donation/DonationSkeleton";
import {
  DONATION_START_MONTH,
  currentKstMonth,
  formatMonthLabel,
  formatWon,
  shiftMonth,
} from "@/features/donation/donationFormat";

const MONTH_BUTTON =
  "h-9 w-9 rounded-lg border border-donation-fieldBorder bg-donation-chip text-base text-donation-label disabled:cursor-default disabled:opacity-35";

const rankBadgeClass = (rank: number) => {
  if (rank === 1) return "bg-surface-accent text-white";
  if (rank <= 3) return "bg-surface-accentBg text-surface-accentText";
  return "bg-donation-chip text-donation-muted";
};

const SectionMessage = ({ children }: { children: string }) => (
  <div className="pb-3 pt-7 text-center text-sm text-donation-muted">{children}</div>
);

const DonationRanking = () => {
  // 빌드 때 미리 그린 HTML과 첫 렌더가 같아야 해서, 현재 달은 마운트 뒤 브라우저 시각으로 정한다.
  const [latestMonth, setLatestMonth] = useState<string | null>(null);
  const [month, setMonth] = useState<string | null>(null);

  useEffect(() => {
    const current = currentKstMonth();
    const latest = current < DONATION_START_MONTH ? DONATION_START_MONTH : current;
    setLatestMonth(latest);
    setMonth(latest);
  }, []);

  const { ranking, isLoading, isLoadingError, isPlaceholderData, refetch } =
    useDonationRanking(month);
  const canGoPrev = !!month && month > DONATION_START_MONTH;
  const canGoNext = !!month && !!latestMonth && month < latestMonth;

  const renderBody = () => {
    if (!month || isLoading) return <RankingSkeleton />;
    if (isLoadingError)
      return <LoadError message="랭킹을 불러오지 못했습니다." onRetry={refetch} />;
    if (ranking.length === 0) {
      return <SectionMessage>이 달에는 아직 승인된 후원이 없습니다.</SectionMessage>;
    }
    return (
      <ol className={`mt-2 ${isPlaceholderData ? "opacity-50" : ""}`}>
        {ranking.map((item, i) => (
          <li
            // 익명 후원은 이름이 없고 같은 순위가 겹칠 수 있어 순서로만 구분된다.
            // eslint-disable-next-line react/no-array-index-key
            key={i}
            className={`flex h-[68px] items-center gap-3 ${
              i === 0 ? "" : "border-t border-donation-rowLine"
            }`}
          >
            <span
              className={`flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-lg text-[13px] font-bold ${rankBadgeClass(
                item.rank
              )}`}
            >
              {item.rank}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[15px] font-bold text-donation-heading">
                {item.isAnonymous ? "익명 후원자" : item.displayName}
              </div>
              <div className="mt-px text-[12.5px] text-donation-muted">{item.donationCount}회</div>
            </div>
            <span className="text-[15px] font-bold tabular-nums text-donation-heading">
              {formatWon(item.totalAmount)}
            </span>
          </li>
        ))}
      </ol>
    );
  };

  return (
    <section
      aria-labelledby="donation-ranking-title"
      className="rounded-[14px] border border-donation-cardBorder bg-donation-card px-6 py-[22px]"
    >
      <div className="flex items-center gap-2.5">
        <h2 id="donation-ranking-title" className="text-[17px] font-bold text-donation-heading">
          월별 후원 랭킹
        </h2>
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            aria-label="이전 달"
            disabled={!canGoPrev}
            onClick={() => month && setMonth(shiftMonth(month, -1))}
            className={MONTH_BUTTON}
          >
            ‹
          </button>
          <span className="min-w-[100px] text-center text-sm tabular-nums font-bold text-donation-heading">
            {month ? formatMonthLabel(month) : <SkeletonBar className="mx-auto h-4 w-[84px]" />}
          </span>
          <button
            type="button"
            aria-label="다음 달"
            disabled={!canGoNext}
            onClick={() => month && setMonth(shiftMonth(month, 1))}
            className={MONTH_BUTTON}
          >
            ›
          </button>
        </div>
      </div>
      {renderBody()}
      <div className="mt-2 border-t border-donation-rowLine pt-3 text-[12.5px] leading-[1.6] text-donation-muted">
        익명 후원은 합산하지 않고 건별로 표시됩니다.
      </div>
    </section>
  );
};

export default DonationRanking;
