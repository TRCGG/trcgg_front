import { useQuery } from "@tanstack/react-query";
import { RecruitListItem } from "@/data/types/recruit";
import { getRecruits } from "@/services/recruit";
import { STALE_TIME } from "@/constants/staleTime";
import { recruitKeys } from "./recruitKeys";

const useRecruits = (guildId: string, status: "open" | "closed", enabled = true) =>
  useQuery<RecruitListItem[]>({
    queryKey: recruitKeys.list(guildId, status),
    queryFn: () => getRecruits(guildId, status),
    enabled: !!guildId && enabled,
    staleTime: STALE_TIME.SECONDS_15,
  });

export default useRecruits;
