import Image from "next/image";
import TossDonateQr from "@/assets/images/toss-donate-qr.png";
import { DonationFlow } from "@/hooks/donation/useDonationFlow";
import DonationAccountCopy from "@/features/donation/DonationAccountCopy";
import { formatWon, tossSendUrl } from "@/features/donation/donationFormat";

const ROW = "flex py-[9px]";
const TERM = "text-donation-muted";
const DESC = "ml-auto font-bold text-donation-heading";

const DonationPayStep = ({ flow }: { flow: DonationFlow }) => {
  const { values, submitError, isSubmitting } = flow;

  return (
    <>
      <h2 className="mb-1.5 text-lg font-bold text-donation-heading">하나은행으로 송금해 주세요</h2>
      <p className="mb-[18px] text-sm leading-[1.7] text-donation-muted">
        송금을 마친 뒤 <b className="text-donation-heading">송금 완료</b>를 눌러 주세요. 운영진이
        입금 내역과 대조해 승인합니다.
      </p>

      <div className="flex flex-wrap items-center gap-5 rounded-xl border border-donation-cardBorder bg-donation-field p-5">
        {/* 휴대폰 화면의 QR은 그 휴대폰으로 찍을 수 없어 모바일에서는 아래 송금 버튼으로 대신한다. */}
        <div className="relative hidden h-[150px] w-[150px] shrink-0 overflow-hidden rounded-[10px] sm:block">
          {/* 원본 이미지는 QR 둘레에 어두운 여백이 넓어, 흰 카드 부분만 보이게 키워서 잘라 낸다. */}
          <div className="absolute left-[-59px] top-[-59px] h-[268px] w-[268px]">
            <Image src={TossDonateQr} alt="토스 송금 QR 코드" width={268} height={268} />
          </div>
        </div>
        <dl className="min-w-[200px] flex-1 text-sm">
          <div className={`${ROW} border-b border-donation-rowLine`}>
            <dt className={TERM}>송금할 금액</dt>
            <dd className={`${DESC} text-lg`}>{formatWon(values.amount)}</dd>
          </div>
          <div className={`${ROW} border-b border-donation-rowLine`}>
            <dt className={TERM}>입금자명</dt>
            <dd className={DESC}>{values.depositorName}</dd>
          </div>
          <div className={ROW}>
            <dt className={TERM}>공개 이름</dt>
            <dd className={DESC}>{values.isAnonymous ? "익명" : values.displayName}</dd>
          </div>
        </dl>
      </div>

      <a
        href={tossSendUrl(values.amount)}
        className="mt-3 flex h-12 items-center justify-center gap-2 rounded-[10px] border border-donation-accentBorder bg-donation-chip text-[15px] font-bold text-donation-accentSoft sm:hidden"
      >
        토스로 송금하기 ›
      </a>

      <DonationAccountCopy />

      <div className="mt-3 rounded-lg border border-donation-pending/30 bg-donation-pending/[0.08] px-3.5 py-3 text-[13.5px] leading-[1.6] text-donation-pendingText">
        송금할 때 입금자명을 <b>{values.depositorName}</b>(으)로 맞춰 주세요. 이름이 다르면 확인이
        늦어질 수 있습니다.
      </div>

      {submitError && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-donation-errorBorder/40 bg-donation-errorBorder/10 px-3.5 py-3 text-[13.5px] leading-[1.6] text-donation-errorText"
        >
          {submitError}
        </div>
      )}

      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={flow.backToForm}
          disabled={isSubmitting}
          className="h-[50px] flex-none rounded-[10px] border border-donation-outline bg-transparent px-5 text-[15px] text-donation-label disabled:opacity-40"
        >
          이전
        </button>
        <button
          type="button"
          onClick={flow.submit}
          disabled={isSubmitting}
          className="h-[50px] flex-1 rounded-[10px] bg-surface-accent text-base font-bold text-white transition-colors hover:enabled:bg-surface-accentHover disabled:opacity-60"
        >
          {isSubmitting ? "접수 중…" : "송금 완료"}
        </button>
      </div>
    </>
  );
};

export default DonationPayStep;
