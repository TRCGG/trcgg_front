import { useQuery } from "@tanstack/react-query";
import { MatchDashboardData, MultiplePlayerInfo } from "@/data/types/record";
import { RecruitEntryCard } from "@/data/types/recruit";
import { getAllRecords } from "@/services/record";
import { getRecruitEntryCard } from "@/services/recruit";
import { STALE_TIME } from "@/constants/staleTime";
import { recruitKeys } from "./recruitKeys";

const MOST_PICK_COUNT = 3;

const isSameText = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** 이름이 정확히 같지 않으면 비슷한 이름의 다른 사람 기록이 올 수 있어 버린다. */
const recordOf = (
  data: MatchDashboardData | MultiplePlayerInfo[] | undefined,
  { riotName, riotTag }: RecruitEntryCard
) =>
  data &&
  !Array.isArray(data) &&
  riotName &&
  riotTag &&
  isSameText(data.member.riotName, riotName) &&
  isSameText(data.member.riotNameTag, riotTag)
    ? data
    : null;

const withRecord = (card: RecruitEntryCard, record: MatchDashboardData | null): RecruitEntryCard =>
  record
    ? {
        ...card,
        games: record.lines.reduce((sum, line) => sum + line.totalCount, 0),
        mostPicks: record.mostPicks
          .slice(0, MOST_PICK_COUNT)
          .map(({ champName, champNameEng, totalCount }) => ({
            champName,
            champNameEng,
            games: totalCount,
          })),
      }
    : card;

const useRecruitEntryCard = (guildId: string, recruitId: number, memberId: string | null) => {
  const {
    data: card,
    isLoading,
    isError,
    refetch,
  } = useQuery<RecruitEntryCard>({
    queryKey: recruitKeys.card(guildId, recruitId, memberId),
    queryFn: () => getRecruitEntryCard(guildId, recruitId, memberId as string),
    enabled: !!guildId && memberId !== null,
    staleTime: STALE_TIME.MINUTE_1,
  });

  // 카드 API는 연동 계정이 리플레이 계정과 매핑되지 않았으면 기록을 비워 보낸다. 전적 페이지처럼 이름#태그로 다시 찾는다.
  const needsRecord = !!card?.riotName && !!card.riotTag && card.mostPicks.length === 0;
  const record = useQuery<MatchDashboardData | MultiplePlayerInfo[]>({
    queryKey: ["userRecords", card?.riotName, card?.riotTag, guildId],
    queryFn: () => getAllRecords(card?.riotName as string, card?.riotTag as string, guildId),
    enabled: needsRecord,
    staleTime: STALE_TIME.MINUTES_3,
  });

  return {
    data: card && needsRecord ? withRecord(card, recordOf(record.data, card)) : card,
    isLoading: isLoading || record.isLoading,
    isError,
    refetch,
  };
};

export default useRecruitEntryCard;
