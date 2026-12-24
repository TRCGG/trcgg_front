"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CompetitionListSkeleton } from "@/features/competition/CompetitionSkeletons";
import AuthCheckError from "@/components/ui/AuthCheckError";
import LoginRequired from "@/components/ui/LoginRequired";
import LoadErrorCard from "@/components/ui/LoadErrorCard";
import TextCard from "@/components/ui/TextCard";
import usePageHeader from "@/hooks/common/usePageHeader";
import useCompetitions from "@/hooks/competition/useCompetitions";
import { canManageGuild } from "@/data/types/guildMember";
import { CompetitionStatus } from "@/data/types/competition";
import CompetitionCard from "@/features/competition/CompetitionCard";
import CompetitionStatusFilter from "@/features/competition/CompetitionStatusFilter";

const CompetitionListPage = () => {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<CompetitionStatus | undefined>(undefined);

  const {
    memberGuildId: guildId,
    guilds,
    isMember,
    hasOwnGuild,
    isLoggedIn,
    isAuthPending,
    isAuthError,
    currentRole,
    isLoadingGuilds,
  } = usePageHeader();
  const isManager = canManageGuild(currentRole);

  const {
    competitions,
    isError: isErrorCompetitions,
    isLoading: isLoadingCompetitions,
    refetch: refetchCompetitions,
  } = useCompetitions(guildId, statusFilter);

  const renderBody = () => {
    if (isAuthPending || isLoadingGuilds) return <CompetitionListSkeleton />;
    if (isAuthError) return <AuthCheckError />;
    if (!isLoggedIn) return <LoginRequired />;
    if (!hasOwnGuild) return <TextCard text="소속된 클랜이 없습니다" />;
    if (!isMember) return <TextCard text="소속된 클랜에서만 이용할 수 있습니다" />;
    if (isLoadingCompetitions) return <CompetitionListSkeleton />;
    if (isErrorCompetitions) {
      return (
        <LoadErrorCard message="대회 목록을 불러오지 못했습니다." onRetry={refetchCompetitions} />
      );
    }

    return (
      <div className="flex flex-col gap-4">
        <CompetitionStatusFilter
          selected={statusFilter}
          onSelect={setStatusFilter}
          totalCount={competitions.length}
        />
        {competitions.length === 0 ? (
          <div className="rounded-xl border border-surface-cardBorder bg-surface-card py-10 text-center text-sm text-primary2">
            표시할 대회가 없습니다
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {competitions.map((competition) => (
              <CompetitionCard
                key={competition.id}
                competition={competition}
                isManager={isManager}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  const clanName = guilds.find((guild) => guild.id === guildId)?.name ?? "클랜";

  return (
    <div className="mx-auto w-full md:max-w-[1080px]">
      <main className="mb-10 mt-7 flex flex-col gap-4 px-4 md:px-0">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-[26px] font-semibold tracking-[-0.4px] text-surface-heading">
              대회
            </h1>
            <p className="mt-2 text-sm leading-[1.6] text-surface-muted">
              {clanName} 클랜에서 열린 대회를 관리하고 참가 신청합니다. 스크림·예선·본선은 대회
              안에서 함께 집계됩니다.
            </p>
          </div>
          {isManager && isLoggedIn && isMember && (
            <button
              type="button"
              onClick={() => router.push("/competitions/new")}
              className="flex h-[38px] shrink-0 items-center gap-1.5 rounded-lg bg-surface-accent hover:bg-surface-accentHover px-4 text-sm text-white"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              대회 생성
            </button>
          )}
        </div>

        {renderBody()}
      </main>
    </div>
  );
};

export default CompetitionListPage;
