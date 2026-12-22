import { useQuery } from "@tanstack/react-query";
import { RecruitEntryCard } from "@/data/types/recruit";
import { getRecruitEntryCard } from "@/services/recruit";
import { STALE_TIME } from "@/constants/staleTime";
import { recruitKeys } from "./recruitKeys";

const useRecruitEntryCard = (guildId: string, recruitId: number, memberId: string | null) =>
  useQuery<RecruitEntryCard>({
    queryKey: recruitKeys.card(guildId, recruitId, memberId),
    queryFn: () => getRecruitEntryCard(guildId, recruitId, memberId as string),
    enabled: !!guildId && memberId !== null,
    staleTime: STALE_TIME.MINUTE_1,
  });

export default useRecruitEntryCard;
