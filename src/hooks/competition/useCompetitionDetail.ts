import { useQuery } from "@tanstack/react-query";
import { CompetitionDetail } from "@/data/types/competition";
import { getCompetitionDetail } from "@/services/competition";
import { isApiError } from "@/services/apiError";
import { STALE_TIME } from "@/constants/staleTime";

/**
 * 대회 상세(경기 목록 포함). 현황판·신청 승인·참가 신청 화면이 제목·상태·규모를 여기서 읽는다.
 * @param guildId Base64 인코딩된 길드 ID
 */
const useCompetitionDetail = (guildId: string, competitionId: number | null) => {
  const { data, isLoadingError, error, isLoading, refetch } = useQuery<CompetitionDetail>({
    queryKey: ["competitionDetail", guildId, competitionId],
    queryFn: () => getCompetitionDetail(guildId, competitionId as number),
    enabled: !!guildId && competitionId !== null,
    staleTime: STALE_TIME.SECONDS_30,
  });

  return {
    competition: data ?? null,
    /** 없는 대회(404)는 조회 실패로 치지 않는다. */
    isLoadFailed: isLoadingError && !(isApiError(error) && error.status === 404),
    isLoading,
    refetch,
  };
};

export default useCompetitionDetail;
