import { useQuery } from "@tanstack/react-query";
import { PlayerCompetitionItem } from "@/data/types/competition";
import { getPlayerCompetitions } from "@/services/competition";
import { STALE_TIME } from "@/constants/staleTime";

/**
 * 한 선수가 참여한 대회 목록. 전적 페이지의 대회 탭에서 쓴다.
 * @param guildId Base64 인코딩된 길드 ID
 * @param playerCode 대시보드 응답의 member.playerCode
 */
const usePlayerCompetitions = (guildId: string, playerCode: string | null, enabled = true) => {
  const { data, isLoadingError, isLoading, refetch } = useQuery<PlayerCompetitionItem[]>({
    queryKey: ["playerCompetitions", guildId, playerCode],
    queryFn: () => getPlayerCompetitions(guildId, playerCode as string),
    enabled: enabled && !!guildId && !!playerCode,
    staleTime: STALE_TIME.MINUTE_1,
  });

  return {
    competitions: data ?? [],
    isLoadingError,
    isLoading,
    refetch,
  };
};

export default usePlayerCompetitions;
