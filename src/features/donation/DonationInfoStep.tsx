import { DONATION_MESSAGE_MAX, DONATION_NAME_MAX } from "@/data/types/donation";
import { DonationFlow } from "@/hooks/donation/useDonationFlow";

const PRESETS = [
  { amount: 1000, label: "1천원" },
  { amount: 5000, label: "5천원" },
  { amount: 10000, label: "1만원" },
  { amount: 30000, label: "3만원" },
];

const LABEL = "text-sm font-bold text-donation-label";
const FIELD =
  "w-full rounded-lg border bg-donation-field px-3.5 text-donation-heading outline-none placeholder:text-donation-placeholder";
const ERROR_TEXT = "mt-1.5 text-[13px] text-donation-error";

const chipClass = (isOn: boolean) =>
  `h-11 whitespace-nowrap rounded-lg border text-sm font-bold ${
    isOn
      ? "border-surface-accentBorder bg-surface-accentBg text-surface-heading"
      : "border-donation-fieldBorder bg-donation-chip text-primary1 hover:border-donation-outline"
  }`;

const borderClass = (hasError: boolean) =>
  hasError ? "border-donation-errorBorder" : "border-donation-fieldBorder";

const RequiredMark = () => <span className="text-donation-error">*</span>;

const LockIcon = () => (
  <svg
    aria-hidden="true"
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
  >
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 018 0v3" />
  </svg>
);

const DonationInfoStep = ({ flow }: { flow: DonationFlow }) => {
  const { values, errors } = flow;

  return (
    <>
      <div className="mb-[22px]">
        <div id="donation-amount-label" className={`mb-2 ${LABEL}`}>
          금액 <RequiredMark />
        </div>
        <div
          role="group"
          aria-labelledby="donation-amount-label"
          className="grid grid-cols-3 gap-2 sm:grid-cols-5"
        >
          {PRESETS.map(({ amount, label }) => {
            const isOn = !values.isCustomAmount && values.amount === amount;
            return (
              <button
                key={amount}
                type="button"
                aria-pressed={isOn}
                onClick={() => flow.pickPreset(amount)}
                className={chipClass(isOn)}
              >
                {label}
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={values.isCustomAmount}
            onClick={flow.pickCustom}
            className={chipClass(values.isCustomAmount)}
          >
            직접 입력
          </button>
        </div>
        {values.isCustomAmount && (
          <label
            htmlFor="donation-amount"
            className={`mt-2 flex h-[46px] items-center rounded-lg border bg-donation-field px-3.5 ${borderClass(
              !!errors.amount
            )}`}
          >
            <span className="sr-only">직접 입력할 금액</span>
            <input
              id="donation-amount"
              type="text"
              inputMode="numeric"
              // eslint-disable-next-line jsx-a11y/no-autofocus -- '직접 입력'을 누른 직후 바로 입력하게 한다
              autoFocus
              value={
                values.amountText || (values.amount ? values.amount.toLocaleString("ko-KR") : "")
              }
              onChange={(e) => flow.changeCustomAmount(e.target.value)}
              placeholder="금액 입력"
              className="min-w-0 flex-1 border-none bg-transparent text-[17px] font-bold text-donation-heading outline-none placeholder:text-donation-placeholder"
            />
            <span className="text-[15px] text-donation-muted">원</span>
          </label>
        )}
        {errors.amount && (
          <div role="alert" className={ERROR_TEXT}>
            {errors.amount}
          </div>
        )}
      </div>

      <label htmlFor="donation-message" className="mb-[22px] block">
        <span className="mb-2 flex items-center justify-between leading-5">
          <span className={LABEL}>
            한마디 <span className="font-normal text-donation-muted">(선택)</span>
          </span>
          <span
            className={`text-[12.5px] tabular-nums ${
              values.message.length >= DONATION_MESSAGE_MAX
                ? "text-donation-error"
                : "text-donation-muted"
            }`}
          >
            {values.message.length}/{DONATION_MESSAGE_MAX}
          </span>
        </span>
        <textarea
          id="donation-message"
          maxLength={DONATION_MESSAGE_MAX}
          rows={2}
          value={values.message}
          onChange={(e) => flow.changeMessage(e.target.value)}
          placeholder="응원의 한마디를 남겨 주세요"
          className={`${FIELD} resize-none border-donation-fieldBorder py-3 text-base leading-[1.6] md:text-[14.5px]`}
        />
      </label>

      <div className="mb-1.5">
        <div className="mb-2 flex items-center justify-between gap-2 leading-5">
          <span id="donation-display-name-label" className={LABEL}>
            공개 이름 {!values.isAnonymous && <RequiredMark />}
          </span>
          <label
            htmlFor="donation-anonymous"
            className="flex cursor-pointer items-center gap-2 text-sm text-donation-label"
          >
            <span className="relative inline-flex h-[18px] w-[18px] shrink-0">
              <input
                id="donation-anonymous"
                type="checkbox"
                checked={values.isAnonymous}
                onChange={(e) => flow.changeAnonymous(e.target.checked)}
                className="peer m-0 h-[18px] w-[18px] cursor-pointer appearance-none rounded border border-donation-checkboxBorder bg-donation-field checked:border-surface-accent checked:bg-surface-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueText"
              />
              <svg
                aria-hidden="true"
                viewBox="0 0 12 12"
                className="pointer-events-none absolute inset-[3px] hidden text-white peer-checked:block"
              >
                <path
                  d="M2.5 6.2 4.9 8.6 9.5 3.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            익명으로 후원
          </label>
        </div>
        {values.isAnonymous ? (
          <div className="flex h-[46px] items-center rounded-lg border border-dashed border-donation-outline bg-donation-chip px-3.5 text-[14.5px] text-primary1">
            &apos;익명 후원자&apos;로 표시됩니다.
          </div>
        ) : (
          <input
            type="text"
            aria-labelledby="donation-display-name-label"
            maxLength={DONATION_NAME_MAX}
            value={values.displayName}
            onChange={(e) => flow.changeDisplayName(e.target.value)}
            placeholder="랭킹과 최근 후원에 보일 이름"
            className={`${FIELD} h-[46px] text-base md:text-[15px] ${borderClass(!!errors.displayName)}`}
          />
        )}
        {errors.displayName && (
          <div role="alert" className={ERROR_TEXT}>
            {errors.displayName}
          </div>
        )}
      </div>

      <div className="mb-5 mt-[22px] h-px bg-donation-cardBorder" />

      <div className="mb-[26px]">
        <label htmlFor="donation-depositor" className="block">
          <span className="mb-2 flex items-center justify-between gap-2 leading-5">
            <span className={LABEL}>
              입금자명 <RequiredMark />
            </span>
            <span className="inline-flex items-center gap-[5px] text-[12.5px] text-donation-muted">
              <LockIcon />
              비공개 · 입금 확인용
            </span>
          </span>
          <input
            id="donation-depositor"
            type="text"
            maxLength={DONATION_NAME_MAX}
            value={values.depositorName}
            onChange={(e) => flow.changeDepositorName(e.target.value)}
            placeholder="송금할 때 쓰는 이름"
            className={`${FIELD} h-[46px] text-base md:text-[15px] ${borderClass(!!errors.depositorName)}`}
          />
        </label>
        {errors.depositorName && (
          <div role="alert" className={ERROR_TEXT}>
            {errors.depositorName}
          </div>
        )}
      </div>

      {flow.submitError && (
        <div role="alert" className={`mb-3 ${ERROR_TEXT}`}>
          {flow.submitError}
        </div>
      )}

      <button
        type="button"
        onClick={flow.goToPay}
        className="h-[50px] w-full rounded-[10px] bg-surface-accent text-base font-bold text-white transition-colors hover:bg-surface-accentHover"
      >
        송금 정보 확인
      </button>
    </>
  );
};

export default DonationInfoStep;
