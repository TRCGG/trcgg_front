import { NextPageWithLayout } from "@/data/types/next";
import ClanManageLayout from "@/features/clanManage/ClanManageLayout";
import ClanSubAccountsPage from "@/features/clanManage/ClanSubAccountsPage";

const ClanSubAccountsRoute: NextPageWithLayout = () => <ClanSubAccountsPage />;

ClanSubAccountsRoute.getLayout = (page) => (
  <ClanManageLayout
    title="부계정 연결 관리"
    description="클랜원의 본계정에 부계정을 연결합니다. 연결된 부계정의 전적은 본계정 전적에 함께 반영됩니다."
  >
    {page}
  </ClanManageLayout>
);

export default ClanSubAccountsRoute;
