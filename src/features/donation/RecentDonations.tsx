"use client";

import { useState } from "react";
import useRecentDonations from "@/hooks/donation/useRecentDonations";
import LoadError from "@/components/ui/LoadError";
import { RecentSkeleton } from "@/features/donation/DonationSkeleton";
import {
  formatAbsoluteTime,
  formatRelativeTime,
  formatWon,
} from "@/features/donation/donationFormat";

const PAGE_SIZE = 5;

const SectionMessage = ({ children }: { children: string }) => (
  <div className="pb-3 pt-6 text-center text-sm text-donation-muted">{children}</div>
);

const RecentDonations = () => {
  const { donations, isLoading, isLoadingError, refetch } = useRecentDonations();
  const [shownCount, setShownCount] = useState(PAGE_SIZE);

  const renderBody = () => {
    if (isLoading) return <RecentSkeleton />;
    if (isLoadingError)
      return <LoadError message="최근 후원을 불러오지 못했습니다." onRetry={refetch} />;
    if (donations.length === 0)
      return <SectionMessage>최근 한 달간 승인된 후원이 없습니다.</SectionMessage>;
    return (
      <>
        <ul className="mt-2 flex flex-col">
          {donations.slice(0, shownCount).map((donation, i) => (
            <li
              key={donation.id}
              className={`flex h-[68px] items-center gap-4 ${
                i === 0 ? "" : "border-t border-donation-rowLine"
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-baseline gap-2 leading-[22px]">
                  <span className="min-w-0 truncate text-[15px] font-bold text-donation-heading">
                    {donation.isAnonymous ? "익명 후원자" : donation.displayName}
                  </span>
                  <time
                    dateTime={donation.createDate}
                    title={formatAbsoluteTime(donation.createDate)}
                    className="shrink-0 whitespace-nowrap text-xs text-donation-time"
                  >
                    {formatRelativeTime(donation.createDate)}
                  </time>
                </div>
                {donation.message && (
                  <p
                    title={donation.message}
                    className="mt-1 truncate text-[13px] leading-5 text-donation-muted"
                  >
                    {donation.message}
                  </p>
                )}
              </div>
              <span className="shrink-0 whitespace-nowrap text-[15px] font-bold tabular-nums text-donation-heading">
                {formatWon(donation.amount)}
              </span>
            </li>
          ))}
        </ul>
        {shownCount < donations.length && (
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setShownCount((count) => count + PAGE_SIZE)}
              className="inline-flex items-center gap-1 px-2.5 py-2 text-[13.5px] text-donation-muted hover:text-donation-heading"
            >
              더 보기
              <svg
                aria-hidden="true"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
          </div>
        )}
      </>
    );
  };

  return (
    <section
      aria-labelledby="donation-recent-title"
      className="rounded-[14px] border border-donation-cardBorder bg-donation-card px-6 pb-3.5 pt-[22px]"
    >
      <div className="flex items-baseline gap-2">
        <h2 id="donation-recent-title" className="text-[17px] font-bold text-donation-heading">
          최근 후원
        </h2>
        <span className="text-[12.5px] text-donation-muted">최근 한 달</span>
      </div>
      {renderBody()}
    </section>
  );
};

export default RecentDonations;
