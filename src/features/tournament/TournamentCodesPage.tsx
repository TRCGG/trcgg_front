"use client";

import { ReactNode, useState } from "react";
import AuthCheckError from "@/components/ui/AuthCheckError";
import usePageHeader from "@/hooks/common/usePageHeader";
import { useTournamentCodes } from "@/hooks/tournament/useTournamentCodes";
import { canManageGuild } from "@/data/types/guildMember";
import TournamentCodeIssuePanel from "@/features/tournament/TournamentCodeIssuePanel";
import TournamentCodeList from "@/features/tournament/TournamentCodeList";
import { PUBLIC_CODE_ISSUE_GUILD_ID } from "@/features/tournament/tournamentMeta";
import { TournamentCode } from "@/data/types/tournament";

interface PanelProps {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}

const Panel = ({ title, aside, children }: PanelProps) => (
  <section className="overflow-hidden rounded-xl border border-surface-cardBorder bg-surface-card">
    <div className="flex items-center gap-2 border-b border-surface-cardBorder px-4 py-3">
      <h2 className="m-0 text-[15px] font-semibold text-surface-heading">{title}</h2>
      {aside && <span className="ml-auto text-xs tabular-nums text-surface-muted">{aside}</span>}
    </div>
    {children}
  </section>
);

const TournamentCodesPage = () => {
  const { guildId, isLoggedIn, isMember, currentRole, isAuthError } = usePageHeader();
  const canIssue = isLoggedIn && isMember && canManageGuild(currentRole);
  // 운영진이 아니면 임시 길드 ID로 발급하고, 목록 API는 세션이 필요해 이번에 발급한 코드만 보여 준다.
  const [publicCodes, setPublicCodes] = useState<TournamentCode[]>([]);
  const guildCodes = useTournamentCodes(guildId, canIssue);
  const codes = canIssue ? (guildCodes.data ?? []) : publicCodes;

  const hasList = !canIssue || guildCodes.data !== undefined;
  const pendingCount = codes.filter((code) => code.status === "PENDING").length;
  const completedCount = codes.filter((code) => code.status === "COMPLETED").length;

  const handlePublicCodesIssued = (issued: TournamentCode[]) =>
    setPublicCodes((prev) => [...issued, ...prev]);

  return (
    <div className="mx-auto w-full pb-16 md:max-w-[1080px]">
      <main className="mt-10 px-4 md:px-0.5">
        <div className="pb-6">
          <h1 className="text-[26px] font-semibold tracking-[-0.4px] text-surface-heading">
            토너먼트 코드
          </h1>
          <p className="mt-2 text-sm leading-[1.6] text-surface-muted">
            토너먼트 코드로 방을 만들면 리플레이를 올리지 않아도 경기 결과가 자동으로 기록됩니다.
          </p>
        </div>

        {isAuthError ? (
          <AuthCheckError />
        ) : (
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_1.6fr]">
            <Panel title="새 코드 발급">
              {canIssue ? (
                <TournamentCodeIssuePanel guildId={guildId} />
              ) : (
                <TournamentCodeIssuePanel
                  guildId={PUBLIC_CODE_ISSUE_GUILD_ID}
                  onIssued={handlePublicCodesIssued}
                />
              )}
            </Panel>
            <Panel
              title="발급한 코드"
              aside={hasList && `대기 ${pendingCount} · 완료 ${completedCount}`}
            >
              <TournamentCodeList
                codes={codes}
                isLoading={canIssue && guildCodes.isLoading}
                isError={canIssue && guildCodes.isLoadingError}
                onRetry={guildCodes.refetch}
              />
            </Panel>
          </div>
        )}
      </main>
    </div>
  );
};

export default TournamentCodesPage;
