import { useQuery } from "@tanstack/react-query";
import { DONATION_LIST_LIMIT_MAX, DonationRecentItem } from "@/data/types/donation";
import { getRecentDonations } from "@/services/donation";

// 페이지 API가 없어 상한만큼 한 번에 받고 '더 보기'는 화면에서 잘라 보여 준다.
const useRecentDonations = () => {
  const { data, isLoading, isError } = useQuery<DonationRecentItem[]>({
    queryKey: ["donation", "recent"],
    queryFn: () => getRecentDonations(DONATION_LIST_LIMIT_MAX),
    staleTime: 60 * 1000,
  });

  return { donations: data ?? [], isLoading, isError };
};

export default useRecentDonations;
