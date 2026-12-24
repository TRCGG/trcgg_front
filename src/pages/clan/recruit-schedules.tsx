import { NextPageWithLayout } from "@/data/types/next";
import ClanManageLayout from "@/features/clanManage/ClanManageLayout";
import RecruitSchedulesPage from "@/features/clanManage/RecruitSchedulesPage";

const RecruitSchedulesRoute: NextPageWithLayout = () => <RecruitSchedulesPage />;

RecruitSchedulesRoute.getLayout = (page) => (
  <ClanManageLayout
    title="정기 내전 관리"
    description="정해 둔 요일과 시각에 맞춰 모집 글을 자동으로 올립니다."
  >
    {page}
  </ClanManageLayout>
);

export default RecruitSchedulesRoute;
