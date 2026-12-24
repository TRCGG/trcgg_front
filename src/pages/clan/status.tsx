import { NextPageWithLayout } from "@/data/types/next";
import ClanManageLayout from "@/features/clanManage/ClanManageLayout";
import ClanMemberStatusPage from "@/features/clanManage/ClanMemberStatusPage";

const ClanMemberStatusRoute: NextPageWithLayout = () => <ClanMemberStatusPage />;

ClanMemberStatusRoute.getLayout = (page) => (
  <ClanManageLayout
    title="클랜원 상태 관리"
    description="비활성화하면 해당 클랜원은 전적 검색·유저 분석에서 노출되지 않습니다. 언제든 다시 활성화할 수 있습니다."
  >
    {page}
  </ClanManageLayout>
);

export default ClanMemberStatusRoute;
