import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { DonationRankingItem } from "@/data/types/donation";
import { getDonationRanking } from "@/services/donation";
import { STALE_TIME } from "@/constants/staleTime";

const RANKING_LIMIT = 10;

/** month가 null이면(아직 현재 달을 모름) 요청하지 않는다. */
const useDonationRanking = (month: string | null) => {
  const { data, isLoading, isLoadingError, isPlaceholderData, refetch } = useQuery<
    DonationRankingItem[]
  >({
    queryKey: ["donation", "ranking", month],
    queryFn: () => getDonationRanking(month ?? "", RANKING_LIMIT),
    enabled: !!month,
    staleTime: STALE_TIME.MINUTE_1,
    // 달을 넘기는 동안 목록이 비었다가 다시 차며 높이가 튀지 않게 한다.
    placeholderData: keepPreviousData,
  });

  return { ranking: data ?? [], isLoading, isLoadingError, isPlaceholderData, refetch };
};

export default useDonationRanking;
