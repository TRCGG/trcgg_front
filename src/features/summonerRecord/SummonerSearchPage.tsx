"use client";

import { useRouter } from "next/navigation";
import usePathParams from "@/hooks/navigation/usePathParams";
import React, { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { MultiplePlayerInfo, MatchDashboardData } from "@/data/types/record";
import { getAllRecords } from "@/services/record";
import usePageHeader from "@/hooks/common/usePageHeader";
import EmptySearchResultCard from "@/features/summonerRecord/EmptySearchResultCard";
import { SummonerPageSkeleton } from "@/features/summonerRecord/SummonerSkeletons";
import MultiplePlayersCard from "@/features/summonerRecord/MultiplePlayersCard";
import AuthCheckError from "@/components/ui/AuthCheckError";
import LoadErrorCard from "@/components/ui/LoadErrorCard";
import TextCard from "@/components/ui/TextCard";
import { isApiError } from "@/services/apiError";
import { STALE_TIME } from "@/constants/staleTime";

const SummonerSearchPage = () => {
  const router = useRouter();
  const { params } = usePathParams("/summoners/[riotName]");
  const riotName = params.riotName ?? "";

  const { guildId, guilds, isLoggedIn, isAuthError, isLoadingGuilds } = usePageHeader();

  const {
    data: userRecordData,
    isLoading: isLoadingUserRecord,
    isLoadingError,
    error,
    refetch,
  } = useQuery<MatchDashboardData | MultiplePlayerInfo[]>({
    queryKey: ["userRecords", riotName, null, guildId],
    queryFn: () => getAllRecords(riotName, null, guildId),
    staleTime: STALE_TIME.MINUTES_3,
    enabled: !!riotName && !!guildId,
  });

  const data = userRecordData;

  // 타입 가드: data가 MultiplePlayerInfo[] 배열인지 확인
  const isPlayerInfoArray = (value: unknown): value is MultiplePlayerInfo[] => {
    return Array.isArray(value);
  };

  // 타입 가드: MatchDashboardData인지 확인
  const isMatchDashboardData = (value: unknown): value is MatchDashboardData => {
    return (
      !Array.isArray(value) &&
      typeof value === "object" &&
      value !== null &&
      "member" in value &&
      "summary" in value
    );
  };

  // 유효한 매치 데이터가 있는지 확인
  const hasValidMatchData = (value: MatchDashboardData): boolean => {
    return (
      value.summary.totalCount > 0 ||
      value.lines.length > 0 ||
      value.mostPicks.length > 0 ||
      value.synergy.length > 0
    );
  };

  // 자동 리다이렉트
  useEffect(() => {
    if (!data) return;

    // 배열이고 1개 결과일 때
    if (isPlayerInfoArray(data) && data.length === 1) {
      router.push(
        `/summoners/${encodeURIComponent(data[0].riotName)}/${encodeURIComponent(data[0].riotNameTag)}`
      );
    }
    // 배열이 아니면 MatchDashboardData (단일 사용자 데이터)
    else if (isMatchDashboardData(data) && hasValidMatchData(data)) {
      router.push(
        `/summoners/${encodeURIComponent(data.member.riotName)}/${encodeURIComponent(data.member.riotNameTag)}`
      );
    }
  }, [router, data]);

  return (
    <div className="w-full md:max-w-[1080px] mx-auto">
      {/* 메인 콘텐츠 */}
      {(() => {
        // 공개 길드가 있으면 비로그인도 볼 수 있어, 볼 수 있는 길드가 없을 때만 막는다
        if (!isLoadingGuilds && guilds.length === 0) {
          if (isAuthError) return <AuthCheckError className="mt-14" />;
          return (
            <TextCard text={isLoggedIn ? "소속된 클랜이 없습니다" : "로그인 후 이용해주세요"} />
          );
        }

        // 로딩 중
        if (isLoadingGuilds || isLoadingUserRecord) {
          return <SummonerPageSkeleton />;
        }

        // 단일 사용자 데이터인 경우
        if (data && isMatchDashboardData(data)) {
          // 곧 소환사 페이지로 넘어가니, 그 페이지의 로딩 화면을 미리 보여 준다.
          if (hasValidMatchData(data)) {
            return <SummonerPageSkeleton />;
          }
          // 빈 데이터면 EmptySearchResultCard 표시
          return <EmptySearchResultCard riotName={riotName} />;
        }

        // 다중 검색 결과인 경우
        if (data && isPlayerInfoArray(data)) {
          // 1개 결과일 때는 자동 리다이렉트를 위해 로딩 표시
          if (data.length === 1) {
            return <SummonerPageSkeleton />;
          }

          // 2개 이상 결과일 때
          if (data.length > 1) {
            return <MultiplePlayersCard players={data} riotName={riotName} />;
          }

          // 빈 배열인 경우
          return <EmptySearchResultCard riotName={riotName} />;
        }

        // 클랜에 없는 소환사는 빈 결과가 아니라 404로 온다
        if (isLoadingError && !(isApiError(error) && error.status === 404)) {
          return (
            <LoadErrorCard
              className="mt-14"
              message="전적을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."
              onRetry={refetch}
            />
          );
        }

        // 검색 결과 없음
        return <EmptySearchResultCard riotName={riotName} />;
      })()}
    </div>
  );
};

export default SummonerSearchPage;
