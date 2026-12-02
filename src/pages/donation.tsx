import Head from "next/head";
import Footer from "@/components/layout/Footer";
import SiteNav from "@/components/layout/SiteNav";
import DonationPanel from "@/features/donation/DonationPanel";
import DonationRanking from "@/features/donation/DonationRanking";
import RecentDonations from "@/features/donation/RecentDonations";

const DonationPage = () => (
  <div className="min-h-screen w-full overflow-x-hidden bg-landing-bg text-primary1">
    <Head>
      <title>후원 - GMOK</title>
      <meta name="description" content="GMOK 서버 운영을 후원하고 월별 후원 랭킹을 확인하세요." />
    </Head>
    <SiteNav />
    <main className="mx-auto max-w-[1120px] px-4 pb-20 pt-7 sm:px-6">
      <div className="px-0.5 pb-[22px] pt-2">
        <h1 className="text-[26px] font-bold tracking-[-0.4px] text-donation-heading">후원</h1>
        <p className="mt-2 max-w-[720px] text-[15px] leading-[1.7] text-donation-muted">
          보내주신 후원은 서버 운영 비용으로 쓰입니다. 응원해 주셔서 감사합니다.
        </p>
      </div>
      <div className="flex flex-wrap items-start gap-4">
        <DonationPanel />
        <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
          <DonationRanking />
          <RecentDonations />
        </div>
      </div>
    </main>
    <Footer />
  </div>
);

export default DonationPage;
