import ClanManageLayout from "@/features/clanManage/ClanManageLayout";
import RecruitScheduleManager from "@/features/recruit/RecruitScheduleManager";
import { useGuildContext } from "@/hooks/auth/GuildContext";
import { NextPageWithLayout } from "@/data/types/next";

const RecruitSchedulesPage: NextPageWithLayout = () => {
  const { guildId } = useGuildContext();
  return <RecruitScheduleManager key={guildId} guildId={guildId} />;
};

RecruitSchedulesPage.getLayout = (page) => (
  <ClanManageLayout
    title="정기 내전 관리"
    description="정해 둔 요일과 시각에 맞춰 모집 글을 자동으로 올립니다."
  >
    {page}
  </ClanManageLayout>
);

export default RecruitSchedulesPage;
