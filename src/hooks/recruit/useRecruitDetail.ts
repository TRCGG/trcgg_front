import { useQuery } from "@tanstack/react-query";
import { RecruitDetail } from "@/data/types/recruit";
import { getRecruit } from "@/services/recruit";
import { STALE_TIME } from "@/constants/staleTime";
import { recruitKeys } from "./recruitKeys";

const useRecruitDetail = (guildId: string, recruitId: number | null) =>
  useQuery<RecruitDetail>({
    queryKey: recruitKeys.detail(guildId, recruitId),
    queryFn: () => getRecruit(guildId, recruitId as number),
    enabled: !!guildId && recruitId !== null,
    staleTime: STALE_TIME.SECONDS_15,
  });

export default useRecruitDetail;
