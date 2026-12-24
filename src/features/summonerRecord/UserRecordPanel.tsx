import UserStatsOverview from "@/features/matchHistory/UserStatsOverview";
import SoloRankPanel from "@/features/matchHistory/SoloRankPanel";
import { toSoloRankState } from "@/features/matchHistory/soloRankState";
import usePageHeader from "@/hooks/common/usePageHeader";
import useMyProfile from "@/hooks/me/useMyProfile";
import LoadError from "@/components/ui/LoadError";
import CardWithTitle from "@/components/ui/CardWithTitle";
import SortToggle from "@/features/matchHistory/SortToggle";
import { MORE_BUTTON_CLASS } from "@/features/matchHistory/recordStyles";
import MostPickRank from "@/features/matchHistory/MostPickRank";
import {
  LineStats,
  MatchDashboardData,
  MostPicksResponse,
  MostPickStats,
  RecentGameRecord,
} from "@/data/types/record";
import MatchItem from "@/features/matchHistory/MatchItem";
import React, { useState, useMemo, useEffect, useRef } from "react";
import useQueryParams from "@/hooks/navigation/useQueryParams";
import useShallowRouter from "@/hooks/navigation/useShallowRouter";
import { currentPathWithQuery } from "@/utils/urlPath";
import { useQuery } from "@tanstack/react-query";
import { getMostPicks, getRecentRecords } from "@/services/record";
import PositionStats from "@/features/matchHistory/PositionStats";
import TeamworkStats, {
  TeamworkSortToggle,
  useTeamworkSort,
} from "@/features/matchHistory/TeamworkStats";
import SummonerTabBar, { SummonerTab } from "@/features/summonerRecord/SummonerTabBar";
import UserChampionRow, { CHAMPION_ROW_GRID } from "@/features/matchHistory/UserChampionRow";
import {
  ChampionRowsSkeleton,
  MatchListSkeleton,
} from "@/features/summonerRecord/SummonerSkeletons";
import PositionFilter from "@/features/statistics/PositionFilter";
import DateRangeFilter, { DateRangeValue } from "@/features/statistics/DateRangeFilter";
import { Position } from "@/services/statistics";
import H2HPanel from "@/features/h2h/H2HPanel";
import CompetitionRecordTab from "@/features/competition/CompetitionRecordTab";
import { useGuildContext } from "@/hooks/auth/GuildContext";
import { STALE_TIME } from "@/constants/staleTime";
import usePullToRefresh from "@/hooks/common/usePullToRefresh";
import useStickyTop from "@/hooks/common/useStickyTop";
import PullToRefreshIndicator from "@/components/ui/PullToRefreshIndicator";

interface Props {
  riotName: string;
  riotTag: string;
  data: MatchDashboardData;
  onRefreshRecords?: () => void;
}

type ChampionSortType = "gameCount" | "winRate" | "kda";

const CHAMPION_SORT_OPTIONS: { type: ChampionSortType; label: string }[] = [
  { type: "gameCount", label: "판수순" },
  { type: "kda", label: "KDA순" },
  { type: "winRate", label: "승률순" },
];

const UserRecordPanel = ({ riotName, riotTag, data, onRefreshRecords }: Props) => {
  const RECORD_DISPLAY_COUNT = 10;
  const MOST_PICK_DISTPLAY_COUNT = 10;
  const { guildId: selectedGuildId } = useGuildContext();
  const { isLoggedIn, isAuthPending } = usePageHeader();
  const { data: myProfile, isLoading: isLoadingProfile } = useMyProfile(isLoggedIn);
  const soloRankState = toSoloRankState({
    rank: data.rank,
    viewerLink: myProfile?.riotLink,
    isViewerLoading: isAuthPending || isLoadingProfile,
  });
  const guildId = selectedGuildId || undefined;

  // 탭 상태를 URL 쿼리(?tab=)로 승격 — 딥링크/새로고침/뒤로가기 대응. 잘못된 값은 overview로 폴백.
  const { push } = useShallowRouter();
  const { params } = useQueryParams();
  const tabParam = params.get("tab");
  const activeTab: SummonerTab =
    tabParam === "champion" || tabParam === "h2h" || tabParam === "competition"
      ? tabParam
      : "overview";
  const [displayCount, setDisplayCount] = useState(RECORD_DISPLAY_COUNT);
  const [championSortType, setChampionSortType] = useState<ChampionSortType>("gameCount");
  const [championSortOrder, setChampionSortOrder] = useState<"asc" | "desc">("desc");
  const [championDateRange, setChampionDateRange] = useState<DateRangeValue>({
    datePreset: "recent",
  });
  const [championPosition, setChampionPosition] = useState<Position>("ALL");

  const {
    data: recentRecordsData,
    isLoading: isLoadingRecentRecords,
    isLoadingError: isRecentRecordsError,
    refetch: refetchRecentRecords,
  } = useQuery<RecentGameRecord[]>({
    queryKey: ["userRecentRecords", riotName, riotTag, guildId],
    queryFn: () => getRecentRecords(riotName, riotTag, guildId),
    staleTime: STALE_TIME.MINUTES_3,
    enabled: !!guildId && !!riotName && !!riotTag,
  });

  // 라인 비중은 most-picks 응답의 lines에서 온다. 아래에서 기록 없는 라인의 조회를
  // 막는데, 막힌 동안 응답이 없다고 비중 표시까지 사라지면 안 되므로 마지막 값을 남긴다.
  const [shareLines, setShareLines] = useState<LineStats[]>([]);
  const dateRangeKey = JSON.stringify(championDateRange);

  // 라인별 기록 유무. 쿼리를 막을지와 버튼을 비활성화할지 둘 다 이 판별을 쓴다.
  // lines를 아직 못 받았으면 막지 않는다 — 첫 진입은 ALL이라 그대로 통과한다.
  const hasRecordInPosition = (position: Position) =>
    position === "ALL" ||
    shareLines.length === 0 ||
    shareLines.some((line) => line.position === position && line.totalCount > 0);

  const {
    data: mostPicksData,
    isLoading: isLoadingMostPicks,
    isFetching: isFetchingMostPicks,
    isLoadingError: isMostPicksError,
    refetch: refetchMostPicks,
  } = useQuery<MostPicksResponse["data"]>({
    queryKey: ["mostPicks", riotName, guildId, championDateRange, championPosition],
    queryFn: () =>
      getMostPicks(riotName, guildId!, {
        datePreset: championDateRange.datePreset,
        season: championDateRange.season,
        fromMonth: championDateRange.fromMonth,
        toMonth: championDateRange.toMonth,
        position: championPosition,
      }),
    staleTime: STALE_TIME.MINUTES_3,
    enabled:
      activeTab === "champion" && !!guildId && !!riotName && hasRecordInPosition(championPosition),
  });

  // 기간이 바뀌면 이전 기간의 lines로 판단하지 않도록 비운다. 비면 게이트가 열려
  // 새 기간의 lines를 다시 받아온다.
  useEffect(() => {
    setShareLines([]);
  }, [dateRangeKey]);

  useEffect(() => {
    const lines = mostPicksData?.lines;
    if (lines) setShareLines(lines);
  }, [mostPicksData]);

  const allRecords = recentRecordsData || [];
  const displayedRecords = allRecords.slice(0, displayCount);
  const hasMoreData = allRecords.length > displayCount;

  // 무한 스크롤: 하단 센티넬이 뷰포트에 들어오면 표시 개수를 늘린다.
  // displayCount 변경 시 옵저버를 재생성해, 센티넬이 여전히 보이면 연속으로 더 채운다.
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!hasMoreData) return undefined;
    const target = loadMoreRef.current;
    if (!target) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setDisplayCount((prev) => prev + RECORD_DISPLAY_COUNT);
        }
      },
      { rootMargin: "100px" }
    );
    observer.observe(target);
    return () => observer.disconnect();
    // 다른 탭에 다녀오면 감시하던 요소가 새로 생기므로 activeTab이 바뀔 때도 다시 단다.
  }, [hasMoreData, displayCount, activeTab]);

  // lines는 이번 시즌만 담아, 새 시즌 첫 경기 전에는 이번 달 기록이 있어도 비어 있다.
  const mostLane = data.lines.reduce<LineStats | undefined>(
    (prev, curr) => (!prev || curr.totalCount > prev.totalCount ? curr : prev),
    undefined
  )?.position;

  const totalGames = data.lines.reduce((sum, line) => sum + line.totalCount, 0);
  const laneShareTotal = shareLines.reduce((sum, line) => sum + line.totalCount, 0);
  const championLaneShare = (position: Position) => {
    if (laneShareTotal === 0) return 0;
    const count = shareLines.find((line) => line.position === position)?.totalCount ?? 0;
    return Math.round((count / laneShareTotal) * 100);
  };
  const totalWins = data.lines.reduce((sum, line) => sum + line.win, 0);
  const totalLoses = data.lines.reduce((sum, line) => sum + line.lose, 0);
  const calculatedWinRate = totalGames > 0 ? ((totalWins / totalGames) * 100).toFixed(2) : "0.00";

  const totalStatData = {
    totalGameCount: totalGames,
    winCount: totalWins,
    loseCount: totalLoses,
    winRate: calculatedWinRate,
  };

  const handleChampionSort = (type: ChampionSortType) => {
    if (type === championSortType) {
      setChampionSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setChampionSortType(type);
      setChampionSortOrder("desc");
    }
  };

  const sortedChampions = useMemo((): MostPickStats[] => {
    const source = mostPicksData?.mostPicks ?? [];
    const sorted = [...source];
    const multiplier = championSortOrder === "asc" ? -1 : 1;
    if (championSortType === "winRate") {
      sorted.sort((a, b) => multiplier * (parseFloat(b.winRate) - parseFloat(a.winRate)));
    } else if (championSortType === "kda") {
      sorted.sort((a, b) => multiplier * (parseFloat(b.kda) - parseFloat(a.kda)));
    } else {
      sorted.sort((a, b) => multiplier * (b.totalCount - a.totalCount));
    }
    return sorted;
  }, [mostPicksData, championSortType, championSortOrder]);

  const handleRefresh = async () => {
    if (onRefreshRecords) {
      await onRefreshRecords();
    }
    await refetchRecentRecords();
  };

  // 새로고침 버튼 대신 맨 위에서 당겨서 새로고침한다(터치 기기). 넓은 화면은 브라우저 새로고침으로 충분하다.
  const pullToRefresh = usePullToRefresh(handleRefresh, activeTab === "overview");
  // 헤더(60px) + 여백 16px
  const sidebar = useStickyTop<HTMLDivElement>(76, 16);

  const teamworkSort = useTeamworkSort();

  const handleTabChange = (tab: SummonerTab) => {
    setDisplayCount(RECORD_DISPLAY_COUNT);
    // URL만 갱신(데이터 refetch·스크롤 리셋 없이). activeTab은 주소의 tab 쿼리에서 파생됨.
    push(currentPathWithQuery({ tab }));
  };

  return (
    <>
      <PullToRefreshIndicator {...pullToRefresh} />
      <main className="mt-6 flex flex-col gap-3 md:mt-9">
        {/* Summary */}
        <UserStatsOverview
          riotName={data.member.riotName}
          riotTag={data.member.riotNameTag}
          totalData={totalStatData}
          monthData={data.summary}
          mostLane={mostLane}
          rankSlot={<SoloRankPanel state={soloRankState} />}
        />

        <div className="mt-3 md:mt-5">
          <SummonerTabBar activeTab={activeTab} onTabChange={handleTabChange} />
        </div>

        {/* ── 종합 탭 ── */}
        {activeTab === "overview" && (
          <div className="flex gap-3 flex-col md:flex-row">
            {/* 경기가 많아 오른쪽이 길어져도 통계가 화면에 남게 한다. */}
            <div
              ref={sidebar.ref}
              style={{ top: sidebar.top }}
              className="flex flex-col gap-3 md:sticky md:w-[350px] md:shrink-0 md:self-start"
            >
              {data.mostPicks && data.mostPicks.length > 0 && (
                <CardWithTitle title="모스트 픽" className="w-full">
                  <MostPickRank mostPickData={data.mostPicks.slice(0, MOST_PICK_DISTPLAY_COUNT)} />
                </CardWithTitle>
              )}

              <CardWithTitle title="포지션 승률">
                <PositionStats linesData={data.lines} />
              </CardWithTitle>

              {data.synergy && data.synergy.length > 0 && (
                <CardWithTitle title="팀워크" action={<TeamworkSortToggle {...teamworkSort} />}>
                  <TeamworkStats
                    synergyData={data.synergy}
                    sortType={teamworkSort.sortType}
                    sortOrder={teamworkSort.sortOrder}
                  />
                </CardWithTitle>
              )}
            </div>

            {isLoadingRecentRecords && (
              <CardWithTitle
                title="최근 전적"
                // 모바일은 한 줄로 쌓이므로 가장 먼저 보고 싶은 최근 경기를 맨 위로 올린다.
                className="order-first w-full min-w-0 md:order-none"
              >
                <MatchListSkeleton />
              </CardWithTitle>
            )}
            {isRecentRecordsError && (
              <CardWithTitle title="최근 전적" className="order-first w-full min-w-0 md:order-none">
                <LoadError
                  message="최근 전적을 불러오지 못했습니다."
                  onRetry={refetchRecentRecords}
                />
              </CardWithTitle>
            )}
            {!isLoadingRecentRecords && !isRecentRecordsError && allRecords.length === 0 && (
              <CardWithTitle title="최근 전적" className="order-first w-full min-w-0 md:order-none">
                <p className="py-12 text-center text-sm text-surface-muted">
                  이 클랜에서 치른 최근 경기가 없어요.
                </p>
              </CardWithTitle>
            )}
            {displayedRecords.length > 0 && (
              <CardWithTitle
                title="최근 전적"
                // 모바일은 한 줄로 쌓이므로 가장 먼저 보고 싶은 최근 경기를 맨 위로 올린다.
                className="order-first w-full min-w-0 md:order-none"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  {displayedRecords.map((datum: RecentGameRecord) => (
                    <MatchItem matchData={datum} key={datum.gameId} besideSidebar />
                  ))}

                  {hasMoreData && (
                    <>
                      {/* 모바일은 무한 스크롤이면 아래 카드에 닿을 수 없어 버튼으로 더 불러온다. */}
                      <button
                        type="button"
                        onClick={() => setDisplayCount((prev) => prev + RECORD_DISPLAY_COUNT)}
                        className={`${MORE_BUTTON_CLASS} md:hidden`}
                      >
                        더보기
                      </button>
                      {/* 숨겨진(display:none) 요소는 교차하지 않으므로 데스크톱에서만 자동으로 불러온다. */}
                      <div
                        ref={loadMoreRef}
                        className="hidden items-center justify-center gap-2 py-4 text-sm text-surface-muted md:flex"
                      >
                        <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v8H4z"
                          />
                        </svg>
                        불러오는 중...
                      </div>
                    </>
                  )}
                </div>
              </CardWithTitle>
            )}
          </div>
        )}

        {/* ── 챔피언 탭 ── */}
        {activeTab === "champion" && (
          <CardWithTitle
            title="챔피언 전적"
            action={
              <SortToggle
                label="챔피언 정렬"
                options={CHAMPION_SORT_OPTIONS}
                sortType={championSortType}
                sortOrder={championSortOrder}
                onSort={handleChampionSort}
              />
            }
          >
            <div className="flex flex-col gap-4">
              {/* 필터 영역: 기간 토글 + 라인 토글 */}
              <div className="flex flex-wrap items-center gap-3">
                <DateRangeFilter onChange={setChampionDateRange} />
                <div className="hidden h-5 w-px bg-surface-cardBorder sm:block" />
                <PositionFilter
                  selectedPosition={championPosition}
                  onSelectPosition={setChampionPosition}
                  share={laneShareTotal > 0 ? championLaneShare : undefined}
                  isDisabled={(position) => !hasRecordInPosition(position)}
                  iconOnlyOnMobile
                />
              </div>

              {(isLoadingMostPicks || isFetchingMostPicks) && <ChampionRowsSkeleton />}
              {isMostPicksError && !isFetchingMostPicks && (
                <LoadError
                  message="챔피언 전적을 불러오지 못했습니다."
                  onRetry={refetchMostPicks}
                />
              )}
              {!(isLoadingMostPicks || isFetchingMostPicks) &&
                !isMostPicksError &&
                sortedChampions.length === 0 && (
                  <p className="py-12 text-center text-sm text-surface-muted">
                    챔피언 전적 데이터가 없습니다
                  </p>
                )}
              {!(isLoadingMostPicks || isFetchingMostPicks) && sortedChampions.length > 0 && (
                <div className="flex flex-col gap-1">
                  <div
                    aria-hidden="true"
                    className={`${CHAMPION_ROW_GRID} hidden pb-1 text-xs text-surface-muted md:grid`}
                  >
                    <span />
                    <span>챔피언</span>
                    <span className="text-center">판수</span>
                    <span>승패</span>
                    <span className="text-center">KDA</span>
                    <span className="text-center">승률</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {sortedChampions.map((champ, i) => (
                      <UserChampionRow key={champ.champNameEng} rank={i + 1} data={champ} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardWithTitle>
        )}

        {/* ── 상대전적 탭 ── */}
        {activeTab === "h2h" && (
          <H2HPanel riotName={riotName} riotTag={riotTag} guildId={guildId} />
        )}

        {/* ── 대회 탭 ── */}
        {activeTab === "competition" && (
          <CompetitionRecordTab
            guildId={guildId}
            playerCode={data.member.playerCode}
            riotName={riotName}
            riotTag={riotTag}
          />
        )}
      </main>
    </>
  );
};

export default UserRecordPanel;
