import { useQuery } from "@tanstack/react-query";
import { RiotRankView } from "@/data/types/record";
import { getLinkedRank } from "@/services/record";
import { STALE_TIME } from "@/constants/staleTime";

const useLinkedRank = (riotName: string, riotTag: string, enabled: boolean) =>
  useQuery<RiotRankView | null>({
    queryKey: ["linkedRank", riotName.toLowerCase(), riotTag.toLowerCase()],
    queryFn: () => getLinkedRank(riotName, riotTag),
    enabled: enabled && !!riotName && !!riotTag,
    staleTime: STALE_TIME.MINUTES_5,
  });

export default useLinkedRank;
