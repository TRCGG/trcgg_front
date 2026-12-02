import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { DonationRankingItem } from "@/data/types/donation";
import { getDonationRanking } from "@/services/donation";

const RANKING_LIMIT = 10;

const useDonationRanking = (month: string) => {
  const { data, isLoading, isError, isPlaceholderData } = useQuery<DonationRankingItem[]>({
    queryKey: ["donation", "ranking", month],
    queryFn: () => getDonationRanking(month, RANKING_LIMIT),
    staleTime: 60 * 1000,
    // 달을 넘기는 동안 목록이 비었다가 다시 차며 높이가 튀지 않게 한다.
    placeholderData: keepPreviousData,
  });

  return { ranking: data ?? [], isLoading, isError, isPlaceholderData };
};

export default useDonationRanking;
