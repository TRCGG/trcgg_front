"use client";

import RecruitScheduleManager from "@/features/recruit/RecruitScheduleManager";
import { useGuildContext } from "@/hooks/auth/GuildContext";

const RecruitSchedulesPage = () => {
  const { guildId } = useGuildContext();
  return <RecruitScheduleManager key={guildId} guildId={guildId} />;
};

export default RecruitSchedulesPage;
