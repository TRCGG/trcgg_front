import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { DONATION_LIST_LIMIT_MAX, DonationRecentItem } from "@/data/types/donation";
import { getRecentDonations } from "@/services/donation";

const RECENT_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

// 기간 조건을 받는 API가 없어 상한만큼 받은 뒤 최근 30일 안의 후원만 남긴다.
// 30일 안에 상한을 넘게 쌓이면 오래된 쪽이 잘린다. '더 보기'는 화면에서 잘라 보여 준다.
const useRecentDonations = () => {
  const { data, isLoading, isError } = useQuery<DonationRecentItem[]>({
    queryKey: ["donation", "recent"],
    queryFn: () => getRecentDonations(DONATION_LIST_LIMIT_MAX),
    staleTime: 60 * 1000,
  });

  const donations = useMemo(() => {
    const since = Date.now() - RECENT_WINDOW_MS;
    return (data ?? []).filter((donation) => new Date(donation.createDate).getTime() >= since);
  }, [data]);

  return { donations, isLoading, isError };
};

export default useRecentDonations;
