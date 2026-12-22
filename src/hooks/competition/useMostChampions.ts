import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { MAX_APPLICATION_CHAMPIONS } from "@/data/types/competition";
import { RiotLinkView } from "@/data/types/me";
import { MatchDashboardData, MultiplePlayerInfo } from "@/data/types/record";
import useChampions from "@/hooks/competition/useChampions";
import { getAllRecords } from "@/services/record";
import { STALE_TIME } from "@/constants/staleTime";

/** 연동 계정이 이번 시즌 내전에서 많이 쓴 챔피언의 영문명. 기록을 못 찾으면 빈 배열이다. */
const useMostChampions = (guildId: string, riotLink: RiotLinkView | null): string[] => {
  const { champions } = useChampions(!!guildId);
  const { data } = useQuery<MatchDashboardData | MultiplePlayerInfo[]>({
    queryKey: ["userRecords", riotLink?.riotName, riotLink?.riotTag, guildId],
    queryFn: () =>
      getAllRecords(riotLink?.riotName as string, riotLink?.riotTag as string, guildId),
    enabled: !!guildId && !!riotLink?.playerCode,
    staleTime: STALE_TIME.MINUTES_3,
  });

  return useMemo(() => {
    // 정확한 이름이 없으면 서버가 비슷한 이름의 다른 사람을 줄 수 있어 계정 코드로 확인한다.
    if (!data || Array.isArray(data) || data.member.playerCode !== riotLink?.playerCode) return [];
    // 신청 API는 목록에 없는 챔피언을 거절한다.
    const selectable = new Set(champions.map((champion) => champion.champNameEng));
    return data.mostPicks
      .map((pick) => pick.champNameEng)
      .filter((name) => selectable.has(name))
      .slice(0, MAX_APPLICATION_CHAMPIONS);
  }, [data, champions, riotLink?.playerCode]);
};

export default useMostChampions;
