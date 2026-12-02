import { useQuery } from "@tanstack/react-query";
import { getUsers } from "@/services/user";
import { PlayerInfo } from "@/data/types/user";
import { STALE_TIME } from "@/constants/staleTime";

interface DebouncedTerm {
  riotName: string;
  riotNameTag: string | null;
}

/**
 * 검색어와 길드 ID를 기반으로 유저 리스트를 조회하는 훅
 * @param debouncedTerm Name, Tag로 파싱된 검색어
 * @param guildId 현재 선택된 디스코드 길드 ID
 */
const useUserSearchQuery = (debouncedTerm: DebouncedTerm, guildId: string) => {
  const queryEnabled = debouncedTerm.riotName.length >= 2 && !!guildId;

  const { data, isLoading, isError } = useQuery<PlayerInfo[]>({
    queryKey: ["userList", debouncedTerm.riotName, debouncedTerm.riotNameTag, guildId],
    queryFn: () => getUsers(debouncedTerm.riotName, debouncedTerm.riotNameTag, guildId),
    enabled: queryEnabled,
    staleTime: STALE_TIME.MINUTES_3,
  });

  return {
    users: data ?? [],
    isLoading,
    isError,
  };
};

export default useUserSearchQuery;
