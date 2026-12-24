import { useQuery } from "@tanstack/react-query";
import { DonationRecentItem } from "@/data/types/donation";
import { getRecentDonations } from "@/services/donation";
import { STALE_TIME } from "@/constants/staleTime";

const RECENT_LIMIT = 20;

// 페이지 API가 없어 한 번에 받고 '더 보기'는 화면에서 잘라 보여 준다.
const useRecentDonations = () => {
  const { data, isLoading, isLoadingError, refetch } = useQuery<DonationRecentItem[]>({
    queryKey: ["donation", "recent", "recent30", RECENT_LIMIT],
    queryFn: () => getRecentDonations(RECENT_LIMIT, "recent30"),
    staleTime: STALE_TIME.MINUTE_1,
  });

  return { donations: data ?? [], isLoading, isLoadingError, refetch };
};

export default useRecentDonations;
