import { useQuery } from "@tanstack/react-query";
import { RecruitLog } from "@/data/types/recruit";
import { getRecruitLogs } from "@/services/recruit";
import { STALE_TIME } from "@/constants/staleTime";
import { recruitKeys } from "./recruitKeys";

const useRecruitLogs = (guildId: string, recruitId: number) =>
  useQuery<RecruitLog[]>({
    queryKey: recruitKeys.logs(guildId, recruitId),
    queryFn: () => getRecruitLogs(guildId, recruitId),
    enabled: !!guildId,
    staleTime: STALE_TIME.SECONDS_15,
  });

export default useRecruitLogs;
