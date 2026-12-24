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
import UserRankHeader from "@/features/statistics/UserRankHeader";
import UserRankItem from "@/features/statistics/UserRankItem";
import { SortBy, SortOrder } from "@/features/statistics/SortHeaderButton";
import { getUserStatistics, Position, DatePreset } from "@/services/statistics";
import { UserStatistics } from "@/data/types/statistics";
import AuthCheckError from "@/components/ui/AuthCheckError";
import TextCard from "@/components/ui/TextCard";
import { STALE_TIME } from "@/constants/staleTime";

const UserStatsPage = () => {
  const [selectedPosition, setSelectedPosition] = useState<Position>("ALL");
  const [sortBy, setSortBy] = useState<SortBy>("winRate");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const period = usePeriodFilter();
  const { dateMode, season, fromMonth, toMonth } = period.query;

  const { guildId, guilds, isLoggedIn, isAuthError, isLoadingGuilds } = usePageHeader();

  const { data, isLoading, isFetching, isFetched, isLoadingError, refetch } = useQuery<
    UserStatistics[]
  >({
    queryKey: ["userStatistics", guildId, selectedPosition, dateMode, season, fromMonth, toMonth],
    queryFn: () =>
      getUserStatistics(
        guildId,
        selectedPosition,
        dateMode as DatePreset,
        season,
        fromMonth,
        toMonth
      ),
    enabled: !!guildId,
    staleTime: STALE_TIME.MINUTES_5,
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

  const sortedUsers = useMemo(() => {
    const users = [...(data || [])];
    const metric = (u: UserStatistics) => {
      if (sortBy === "totalGames") return u.totalCount || 0;
      if (sortBy === "kda") return parseFloat(u.kda) || 0;
      return parseFloat(u.winRate) || 0;
    };
    users.sort((a, b) => (sortOrder === "asc" ? metric(a) - metric(b) : metric(b) - metric(a)));
    return users;
  }, [data, sortBy, sortOrder]);

  const { visible, hasMore, sentinelRef } = useIncrementalReveal(
    sortedUsers,
    [selectedPosition, dateMode, season, fromMonth, toMonth].join("|")
  );

  const clanName = guilds.find((guild) => guild.id === guildId)?.name || "클랜";
  // 공개 길드가 있으면 비로그인도 볼 수 있어, 볼 수 있는 길드가 없을 때만 막는다
  const noGuild = !isLoadingGuilds && guilds.length === 0;

  let status: StatRankStatus = "ready";
  if (isLoadingGuilds || isLoading || isFetching) status = "loading";
  else if (isLoadingError) status = "error";
  else if (isFetched && sortedUsers.length === 0) status = "empty";

  return (
    <div className="mx-auto w-full pb-16 md:max-w-[1080px]">
      <title>{`${clanName} 유저 분석 - GMOK`}</title>

      <div className="mt-7 flex flex-col gap-5">
        <StatPageTitle
          title="유저 분석"
          description="내전을 5판 이상 플레이한 소환사만 통계에 표시합니다."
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
            emptyText="5판 이상 플레이한 소환사가 없어 통계를 보여줄 수 없습니다."
            header={<UserRankHeader sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />}
          >
            {visible.map((user, index) => (
              <UserRankItem
                key={user.playerCode}
                rank={index + 1}
                position={user.position}
                riotName={user.riotName}
                riotNameTag={user.riotNameTag}
                totalGames={user.totalCount}
                wins={user.win}
                losses={user.lose}
                kda={user.kda}
                winRate={user.winRate}
              />
            ))}
            {hasMore && <div ref={sentinelRef} className="h-10" />}
          </StatRankTable>
        )}
      </div>
    </div>
  );
};

export default UserStatsPage;
