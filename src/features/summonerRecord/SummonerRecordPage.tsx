"use client";

import { useRouter } from "next/navigation";
import usePathParams from "@/hooks/navigation/usePathParams";
import React, { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MatchDashboardData, MultiplePlayerInfo } from "@/data/types/record";
import { getAllRecords } from "@/services/record";
import EmptySearchResultCard from "@/features/summonerRecord/EmptySearchResultCard";
import LinkedNoRecordPanel from "@/features/summonerRecord/LinkedNoRecordPanel";
import useLinkedRank from "@/hooks/record/useLinkedRank";
import UserRecordPanel from "@/features/summonerRecord/UserRecordPanel";
import MultiplePlayersCard from "@/features/summonerRecord/MultiplePlayersCard";
import { SummonerPageSkeleton } from "@/features/summonerRecord/SummonerSkeletons";
import usePageHeader from "@/hooks/common/usePageHeader";
import AuthCheckError from "@/components/ui/AuthCheckError";
import LoadErrorCard from "@/components/ui/LoadErrorCard";
import TextCard from "@/components/ui/TextCard";
import { addRecentSearch } from "@/utils/recentSearches";
import { isApiError } from "@/services/apiError";
import { STALE_TIME } from "@/constants/staleTime";

const SummonerRecordPage = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isReady, params } = usePathParams("/summoners/[riotName]/[riotTag]");
  const riotName = params.riotName ?? "";
  const riotTag = params.riotTag ?? "";

  const { guildId, guilds, isLoggedIn, isAuthError, isLoadingGuilds } = usePageHeader();

  const {
    data: userRecordData,
    dataUpdatedAt,
    isLoading: isLoadingUserRecord,
    isSuccess: isUserRecordLoaded,
    error: userRecordError,
    refetch: refetchUserRecords,
  } = useQuery<MatchDashboardData | MultiplePlayerInfo[]>({
    queryKey: ["userRecords", riotName, riotTag, guildId],
    queryFn: () => getAllRecords(riotName, riotTag, guildId),
    staleTime: STALE_TIME.MINUTES_3,
    enabled: !!riotName && !!guildId,
  });

  // 타입 가드: MatchDashboardData인지 확인
  const isMatchDashboardData = (data: unknown): data is MatchDashboardData => {
    return (
      !Array.isArray(data) &&
      typeof data === "object" &&
      data !== null &&
      "member" in data &&
      "summary" in data
    );
  };

  // 유효한 매치 데이터가 있는지 확인
  const hasValidMatchData = (data: MatchDashboardData): boolean => {
    return (
      data.summary.totalCount > 0 ||
      data.lines.length > 0 ||
      data.mostPicks.length > 0 ||
      data.synergy.length > 0
    );
  };

  // 타입 가드: MultiplePlayerInfo[] 배열인지 확인
  const isMultiplePlayerInfo = (data: unknown): data is MultiplePlayerInfo[] => {
    return Array.isArray(data);
  };

  const data = userRecordData;
  const hasRecord = !!data && isMatchDashboardData(data) && hasValidMatchData(data);

  // 렌더링 전 HTML에 noindex가 있으면 Google이 렌더링을 건너뛰어, 결과 없음이 확정된 뒤에만 붙인다(404 외 요청 실패는 제외)
  // 클랜에 없는 소환사는 빈 결과가 아니라 404로 온다
  const isNotGuildMember = isApiError(userRecordError) && userRecordError.status === 404;
  const isLoadFailed = !!userRecordError && !userRecordData && !isNotGuildMember;
  const { data: linkedRank, isLoading: isLoadingLinkedRank } = useLinkedRank(
    riotName,
    riotTag,
    isNotGuildMember
  );

  // 서버는 대소문자·띄어쓰기가 달라도 찾아 준다. 그때는 실제 롤 아이디 주소로 바꾼다.
  const member = hasRecord ? data.member : null;
  const isTypedDifferently =
    !!member && (member.riotName !== riotName || member.riotNameTag !== riotTag);

  useEffect(() => {
    if (!member || !isTypedDifferently) return;
    // 주소가 바뀌면 같은 전적을 다시 받게 되므로, 받은 것을 새 주소의 키에 미리 넣는다. 더 최신 전적이 있으면 둔다.
    const key = ["userRecords", member.riotName, member.riotNameTag, guildId];
    if ((queryClient.getQueryState(key)?.dataUpdatedAt ?? 0) < dataUpdatedAt) {
      queryClient.setQueryData(key, data, { updatedAt: dataUpdatedAt });
    }
    router.replace(
      `/summoners/${encodeURIComponent(member.riotName)}/${encodeURIComponent(member.riotNameTag)}${window.location.search}`
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- router는 그릴 때마다 새로 만들어져, 넣으면 이동이 겹친다
  }, [isTypedDifferently, member?.riotName, member?.riotNameTag]);

  // 오타로 검색한 아이디가 남지 않도록 찾은 소환사만 최근 검색어에 저장한다.
  const isFound = (hasRecord && !isTypedDifferently) || (isNotGuildMember && !!linkedRank);
  useEffect(() => {
    if (isFound) addRecentSearch({ riotName, riotTag });
  }, [isFound, riotName, riotTag]);

  const guildName = guilds.find((guild) => guild.id === guildId)?.name;
  const isConfirmedEmpty =
    isReady &&
    !isLoadingGuilds &&
    !isAuthError &&
    (guilds.length === 0 || (isUserRecordLoaded && !hasRecord) || isNotGuildMember);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://gmok.kr";
  const pageTitle = riotName ? `${riotName}#${riotTag} - GMOK` : "GMOK - 전적 검색";
  const pageUrl = riotName
    ? `${siteUrl}/summoners/${encodeURIComponent(riotName)}/${encodeURIComponent(riotTag)}`
    : siteUrl;

  return (
    <>
      <title>{pageTitle}</title>
      {isConfirmedEmpty && <meta name="robots" content="noindex" />}
      <meta property="og:title" content="롤 길드 전적 검색 - 지목 | GMOK.KR" />
      <meta
        property="og:description"
        content="리그 오브 레전드 길드 내 전적 검색 서비스를 제공하는 GMOK입니다."
      />
      <meta property="og:url" content={pageUrl} />
      <div className="w-full min-h-screen pb-10">
        {/* app/providers.tsx가 모바일에 주는 px-2를 되돌려, 좌우 여백을 헤더와 같은 site-container 값으로 맞춘다. */}
        <div className="site-container max-md:-mx-2 max-md:w-[calc(100%+16px)]">
          {/* 메인 콘텐츠 */}
          {(() => {
            // 공개 길드가 있으면 비로그인도 볼 수 있어, 볼 수 있는 길드가 없을 때만 막는다
            if (!isLoadingGuilds && guilds.length === 0) {
              if (isAuthError) return <AuthCheckError className="mt-14" />;
              return (
                <TextCard text={isLoggedIn ? "소속된 클랜이 없습니다" : "로그인 후 이용해주세요"} />
              );
            }

            if (!riotName || !guildId || isLoadingUserRecord || isTypedDifferently) {
              return <SummonerPageSkeleton />;
            }

            // 다중 검색 결과인 경우
            if (data && isMultiplePlayerInfo(data)) {
              return <MultiplePlayersCard riotName={riotName} players={data} />;
            }

            // 단일 검색 결과인 경우
            if (data && isMatchDashboardData(data) && hasValidMatchData(data)) {
              return (
                <UserRecordPanel
                  key={`${riotName}-${riotTag}`}
                  riotName={riotName}
                  riotTag={riotTag}
                  data={data}
                  onRefreshRecords={refetchUserRecords}
                />
              );
            }

            if (isNotGuildMember && isLoadingLinkedRank) {
              return <SummonerPageSkeleton />;
            }

            if (isNotGuildMember && linkedRank) {
              return (
                <LinkedNoRecordPanel
                  riotName={riotName}
                  riotTag={riotTag}
                  guildName={guildName}
                  rank={linkedRank}
                />
              );
            }

            if (isLoadFailed) {
              return (
                <LoadErrorCard
                  className="mt-14"
                  message="전적을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."
                  onRetry={refetchUserRecords}
                />
              );
            }

            return <EmptySearchResultCard riotName={riotName} riotTag={riotTag} />;
          })()}
        </div>
      </div>
    </>
  );
};

export default SummonerRecordPage;
