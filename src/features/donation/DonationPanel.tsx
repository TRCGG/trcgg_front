"use client";

import useDonationFlow from "@/hooks/donation/useDonationFlow";
import DonationSteps from "@/features/donation/DonationSteps";
import DonationInfoStep from "@/features/donation/DonationInfoStep";
import DonationPayStep from "@/features/donation/DonationPayStep";
import DonationDoneStep from "@/features/donation/DonationDoneStep";
import DonationLoginDialog from "@/features/donation/DonationLoginDialog";

const DonationPanel = () => {
  const flow = useDonationFlow();

  return (
    <>
      <section
        aria-label="후원하기"
        className="min-w-0 flex-[1_1_480px] rounded-[14px] border border-donation-cardBorder bg-donation-card px-5 py-6 sm:px-[26px] lg:sticky lg:top-[84px]"
      >
        <DonationSteps current={flow.step} />
        {flow.step === "form" && <DonationInfoStep flow={flow} />}
        {flow.step === "pay" && <DonationPayStep flow={flow} />}
        {flow.step === "done" && <DonationDoneStep flow={flow} />}
      </section>
      {/* sticky 섹션은 쌓임 맥락을 만들어, 안에 두면 모달이 상단 검색창보다 아래에 깔린다. */}
      <DonationLoginDialog
        isOpen={flow.isLoginOpen}
        onClose={flow.closeLogin}
        onLogin={flow.login}
      />
    </>
  );
};

export default DonationPanel;
