import { DonationStep } from "@/hooks/donation/useDonationFlow";

const STEPS: { key: DonationStep; label: string }[] = [
  { key: "form", label: "정보 입력" },
  { key: "pay", label: "송금" },
  { key: "done", label: "승인 대기" },
];

const DonationSteps = ({ current }: { current: DonationStep }) => {
  const currentIndex = STEPS.findIndex((step) => step.key === current);

  return (
    <ol aria-label="후원 단계" className="mb-[26px] flex items-center text-sm">
      {STEPS.map((step, index) => {
        const isCurrent = index === currentIndex;
        const isPast = index < currentIndex;
        const isLast = index === STEPS.length - 1;
        return (
          <li
            key={step.key}
            aria-current={isCurrent ? "step" : undefined}
            className={`flex min-w-0 items-center gap-2 ${isLast ? "flex-none" : "flex-1"}`}
          >
            <span
              className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                isCurrent || isPast
                  ? "border-surface-accent bg-surface-accent text-white"
                  : "border-donation-outline bg-transparent text-donation-muted"
              }`}
            >
              {isPast ? "✓" : index + 1}
            </span>
            <span
              className={`whitespace-nowrap ${
                isCurrent || isPast ? "text-donation-heading" : "text-donation-muted"
              } ${isCurrent ? "font-bold" : ""}`}
            >
              {step.label}
            </span>
            {!isLast && (
              <span
                aria-hidden="true"
                className={`mx-2.5 h-px min-w-3 flex-1 ${
                  isPast ? "bg-surface-accent" : "bg-donation-fieldBorder"
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
};

export default DonationSteps;
