import { useQuery } from "@tanstack/react-query";
import { CompetitionApplicationItem } from "@/data/types/competition";
import { getApplications } from "@/services/competition";
import { STALE_TIME } from "@/constants/staleTime";

/**
 * 대회 신청 목록. 상태 필터가 서버에 있지만 탭 전환마다 재조회하지 않도록 전체를 받아
 * 화면에서 상태별로 나눈다(신청은 최대 수백 건이라 전량이 부담되지 않는다).
 */
const useCompetitionApplications = (guildId: string, competitionId: number | null) => {
  const { data, isLoadingError, isLoading, isFetching, refetch } = useQuery<
    CompetitionApplicationItem[]
  >({
    queryKey: ["competitionApplications", guildId, competitionId],
    queryFn: () => getApplications(guildId, competitionId as number),
    enabled: !!guildId && competitionId !== null,
    staleTime: STALE_TIME.SECONDS_15,
  });

  return {
    applications: data ?? [],
    isLoadingError,
    isLoading,
    isFetching,
    refetch,
  };
};

export default useCompetitionApplications;
