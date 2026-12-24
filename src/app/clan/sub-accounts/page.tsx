import type { Metadata } from "next";
import ClanSubAccountsPage from "@/features/clanManage/ClanSubAccountsPage";
import ClanPageHeader from "@/features/clanManage/ClanPageHeader";

export const metadata: Metadata = {
  title: "부계정 연결 관리 - GMOK",
};

const ClanSubAccountsRoute = () => (
  <>
    <ClanPageHeader
      title="부계정 연결 관리"
      description="클랜원의 본계정에 부계정을 연결합니다. 연결된 부계정의 전적은 본계정 전적에 함께 반영됩니다."
    />
    <ClanSubAccountsPage />
  </>
);

export default ClanSubAccountsRoute;
