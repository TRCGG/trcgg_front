"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import usePageHeader from "@/hooks/common/usePageHeader";
import usePeriodFilter from "@/hooks/statistics/usePeriodFilter";
import useIncrementalReveal from "@/hooks/statistics/useIncrementalReveal";
import PositionFilter from "@/features/statistics/PositionFilter";
import PeriodFilter from "@/features/statistics/PeriodFilter";
import StatPageTitle from "@/features/statistics/StatPageTitle";
import StatRankTable, { StatRankStatus } from "@/features/statistics/StatRankTable";
import ChampionRankHeader from "@/features/statistics/ChampionRankHeader";
import ChampionRankItem from "@/features/statistics/ChampionRankItem";
import { SortBy, SortOrder } from "@/features/statistics/SortHeaderButton";
import { getChampionStatistics, Position, DatePreset } from "@/services/statistics";
import { ChampionStatistics } from "@/data/types/statistics";
import AuthCheckError from "@/components/ui/AuthCheckError";
import TextCard from "@/components/ui/TextCard";
import { STALE_TIME } from "@/constants/staleTime";

const TIER_SIZE = 10;

const ChampionStatsPage = () => {
  const [selectedPosition, setSelectedPosition] = useState<Position>("ALL");
  const [sortBy, setSortBy] = useState<SortBy>("winRate");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const period = usePeriodFilter();
  const { dateMode, season, fromMonth, toMonth } = period.query;

  const { guildId, guilds, isLoggedIn, isAuthError, isLoadingGuilds } = usePageHeader();

  const { data, isLoading, isFetching, isFetched, isLoadingError, refetch } = useQuery<
    ChampionStatistics[]
  >({
    queryKey: [
      "championStatistics",
      guildId,
      selectedPosition,
      dateMode,
      season,
      fromMonth,
      toMonth,
    ],
    queryFn: () =>
      getChampionStatistics(
        guildId,
        selectedPosition,
        dateMode as DatePreset,
        season,
        fromMonth,
        toMonth
      ),
    enabled: !!guildId,
    staleTime: STALE_TIME.MINUTES_10,
    structuralSharing: false,
    placeholderData: undefined,
  });

  const handleSort = (column: SortBy) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("desc");
    }
  };

  const popularChampions = useMemo(
    () =>
      [...(data || [])]
        .sort((a, b) => b.totalCount - a.totalCount)
        .slice(0, TIER_SIZE)
        .map((c) => c.champNameEng),
    [data]
  );

  const sortedChampions = useMemo(() => {
    const champions = [...(data || [])];
    const metric = (c: ChampionStatistics) => {
      if (sortBy === "totalGames") return c.totalCount;
      if (sortBy === "kda") return parseFloat(c.kda) || 0;
      return parseFloat(c.winRate) || 0;
    };
    champions.sort((a, b) => (sortOrder === "asc" ? metric(a) - metric(b) : metric(b) - metric(a)));
    return champions;
  }, [data, sortBy, sortOrder]);

  const { visible, hasMore, sentinelRef } = useIncrementalReveal(
    sortedChampions,
    [selectedPosition, dateMode, season, fromMonth, toMonth].join("|")
  );

  const clanName = guilds.find((guild) => guild.id === guildId)?.name || "클랜";
  // 공개 길드가 있으면 비로그인도 볼 수 있어, 볼 수 있는 길드가 없을 때만 막는다
  const noGuild = !isLoadingGuilds && guilds.length === 0;

  let status: StatRankStatus = "ready";
  if (isLoadingGuilds || isLoading || isFetching) status = "loading";
  else if (isLoadingError) status = "error";
  else if (isFetched && sortedChampions.length === 0) status = "empty";

  const tierOf = (rank: number): 1 | 5 | undefined => {
    const total = sortedChampions.length;
    if (rank <= TIER_SIZE && total - rank >= TIER_SIZE) return 1;
    if (total - rank < TIER_SIZE && rank > TIER_SIZE) return 5;
    return undefined;
  };

  return (
    <div className="mx-auto w-full pb-16 md:max-w-[1080px]">
      <title>{`${clanName} 챔피언 분석 - GMOK`}</title>

      <div className="mt-7 flex flex-col gap-5">
        <StatPageTitle
          title="챔피언 분석"
          description="5판 이상 플레이된 챔피언만 통계에 표시합니다."
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <PeriodFilter controls={period.controls} />
          <PositionFilter
            selectedPosition={selectedPosition}
            onSelectPosition={setSelectedPosition}
            iconOnlyOnMobile
            compactOnMobile
          />
        </div>

        {noGuild && isAuthError && <AuthCheckError />}
        {noGuild && !isAuthError && (
          <TextCard text={isLoggedIn ? "소속된 클랜이 없습니다" : "로그인 후 이용해주세요"} />
        )}
        {!noGuild && (
          <StatRankTable
            status={status}
            onRetry={refetch}
            emptyText="5판 이상 플레이한 챔피언이 없어 통계를 보여줄 수 없습니다."
            header={
              <ChampionRankHeader sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
            }
          >
            {visible.map((champion, index) => (
              <ChampionRankItem
                key={`${champion.champNameEng}_${champion.position}`}
                rank={index + 1}
                championName={champion.champName}
                championNameEng={champion.champNameEng}
                position={champion.position}
                winRate={champion.winRate}
                kda={champion.kda}
                gameCount={champion.totalCount}
                tier={tierOf(index + 1)}
                isPopular={popularChampions.includes(champion.champNameEng)}
              />
            ))}
            {hasMore && <div ref={sentinelRef} className="h-10" />}
          </StatRankTable>
        )}
      </div>
    </div>
  );
};

export default ChampionStatsPage;
