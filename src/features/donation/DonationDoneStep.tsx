import { DonationFlow } from "@/hooks/donation/useDonationFlow";
import { formatWon } from "@/features/donation/donationFormat";

const DonationDoneStep = ({ flow }: { flow: DonationFlow }) => {
  const { values } = flow;

  return (
    <div className="px-2 pb-2 pt-4 text-center">
      <span
        aria-hidden="true"
        className="mx-auto mb-3.5 flex h-14 w-14 items-center justify-center rounded-full bg-surface-accentBg text-surface-accentText"
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      </span>
      <h2 className="mb-2 text-xl font-bold text-donation-heading">후원해 주셔서 감사합니다</h2>
      <p className="mx-auto max-w-[380px] text-[14.5px] leading-[1.75] text-donation-muted">
        후원금은 서버 운영에 소중히 쓰겠습니다. 운영진이 입금을 확인하기 전까지는{" "}
        <b className="text-donation-pending">승인 대기</b> 상태이며, 확인 후 랭킹과 최근 후원에
        표시됩니다.
      </p>
      <div className="mt-[18px] inline-flex flex-wrap justify-center gap-x-4 gap-y-1.5 rounded-[10px] border border-donation-cardBorder bg-donation-field px-[18px] py-3 text-sm">
        <span className="text-donation-muted">
          금액 <b className="text-donation-heading">{formatWon(values.amount)}</b>
        </span>
        <span className="text-donation-muted">
          공개 이름{" "}
          <b className="text-donation-heading">
            {values.isAnonymous ? "익명" : values.displayName}
          </b>
        </span>
      </div>
      <div className="mt-5">
        <button
          type="button"
          onClick={flow.restart}
          className="h-11 rounded-[10px] border border-donation-outline bg-transparent px-5 text-[14.5px] text-donation-label hover:border-donation-muted"
        >
          다시 후원하기
        </button>
      </div>
    </div>
  );
};

export default DonationDoneStep;
