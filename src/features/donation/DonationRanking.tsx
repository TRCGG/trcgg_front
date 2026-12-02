import { useMemo, useState } from "react";
import useDonationRanking from "@/hooks/donation/useDonationRanking";
import {
  DONATION_START_MONTH,
  currentKstMonth,
  formatMonthLabel,
  formatWon,
  monthsBetween,
} from "@/features/donation/donationFormat";

const MONTH_BUTTON =
  "h-9 w-9 rounded-lg border border-donation-fieldBorder bg-donation-chip text-base text-donation-label disabled:cursor-default disabled:opacity-35";

const rankBadgeClass = (rank: number) => {
  if (rank === 1) return "bg-blueText text-donation-onAccent";
  if (rank <= 3) return "bg-blue text-donation-accentSoft";
  return "bg-donation-chip text-donation-muted";
};

const SectionMessage = ({ children }: { children: string }) => (
  <div className="pb-3 pt-7 text-center text-sm text-donation-muted">{children}</div>
);

const DonationRanking = () => {
  const months = useMemo(() => monthsBetween(DONATION_START_MONTH, currentKstMonth()), []);
  const [month, setMonth] = useState(months[months.length - 1]);
  const { ranking, isLoading, isError, isPlaceholderData } = useDonationRanking(month);
  const index = months.indexOf(month);

  const renderBody = () => {
    if (isLoading) return <SectionMessage>불러오는 중…</SectionMessage>;
    if (isError) return <SectionMessage>랭킹을 불러오지 못했습니다.</SectionMessage>;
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
          {months.length > 1 && (
            <button
              type="button"
              aria-label="이전 달"
              disabled={index <= 0}
              onClick={() => setMonth(months[index - 1])}
              className={MONTH_BUTTON}
            >
              ‹
            </button>
          )}
          <span className="min-w-[100px] text-right text-sm font-bold text-donation-heading">
            {formatMonthLabel(month)}
          </span>
          {months.length > 1 && (
            <button
              type="button"
              aria-label="다음 달"
              disabled={index >= months.length - 1}
              onClick={() => setMonth(months[index + 1])}
              className={MONTH_BUTTON}
            >
              ›
            </button>
          )}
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
