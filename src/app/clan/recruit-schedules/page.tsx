import type { Metadata } from "next";
import RecruitSchedulesPage from "@/features/clanManage/RecruitSchedulesPage";
import ClanPageHeader from "@/features/clanManage/ClanPageHeader";

export const metadata: Metadata = {
  title: "정기 내전 관리 - GMOK",
};

const RecruitSchedulesRoute = () => (
  <>
    <ClanPageHeader
      title="정기 내전 관리"
      description="정해 둔 요일과 시각에 맞춰 모집 글을 자동으로 올립니다."
    />
    <RecruitSchedulesPage />
  </>
);

export default RecruitSchedulesRoute;
