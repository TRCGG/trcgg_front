import type { MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { CompetitionSummary } from "@/data/types/competition";
import {
  competitionInitial,
  formatGameSummary,
  formatParticipants,
  getCompetitionStatusMeta,
} from "./competitionMeta";

interface Props {
  competition: CompetitionSummary;
  /** 운영진(guildManager 이상)이면 승인 버튼, 아니면 참가 신청 버튼을 보여준다. */
  isManager: boolean;
}

const CompetitionCard = ({ competition, isManager }: Props) => {
  const router = useRouter();
  const status = getCompetitionStatusMeta(competition.status);
  const isClosed = competition.status === "CLOSED";
  // 운영진도 대회에 뛴다. 신청 라우트에 manager 미들웨어가 없어 백엔드도 허용한다.
  // (프로토타입의 isAdmin은 운영진/참가자 화면을 번갈아 보기 위한 장치였을 뿐이다.)
  const showApply = competition.status === "RECRUITING";
  // 거절한 신청도 되살릴 수 있어야 하므로 대기 건수와 무관하게 모집중이면 항상 열어 둔다.
  // (마지막 신청자를 거절하면 pendingCount가 0이 되어 승인 화면에 갈 길이 끊겼다.)
  // 마감 뒤에도 대기 건이 남아 있으면 처리할 수 있게 둔다.
  const showApproval =
    isManager && (competition.status === "RECRUITING" || competition.pendingCount > 0);
  const approvalLabel =
    competition.pendingCount > 0 ? `신청 ${competition.pendingCount}건 승인` : "참가 신청 관리";

  const openBoard = () => router.push(`/competitions/${competition.id}`);
  // 카드 전체가 현황판으로 가므로, 안쪽 버튼은 자기 목적지로만 가도록 전파를 끊는다.
  const go = (path: string) => (e: MouseEvent) => {
    e.stopPropagation();
    router.push(`/competitions/${competition.id}${path}`);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={openBoard}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") openBoard();
      }}
      className="flex cursor-pointer items-center gap-4 rounded-xl border border-surface-cardBorder bg-surface-card px-4 py-4 hover:border-surface-hoverBorder sm:gap-5 sm:px-5"
    >
      <div
        className={`hidden h-14 w-14 shrink-0 items-center justify-center rounded text-xl font-semibold sm:flex ${
          isClosed ? "bg-surface-tableHead text-primary3" : "bg-blueText/10 text-blueText"
        }`}
      >
        {competitionInitial(competition.name)}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-[7px]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="min-w-0 break-words text-[17px] font-semibold text-primary1">
            {competition.name}
          </span>
          <span
            className={`rounded px-2 py-0.5 text-[11px] font-semibold ${status.textClass} ${status.bgClass}`}
          >
            {status.label}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-primary2">
          <span>
            참가 <span className="text-primary1">{formatParticipants(competition)}</span>
          </span>
          <span className="text-surface-chipBorder">|</span>
          <span>{formatGameSummary(competition)}</span>
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-stretch gap-2 sm:flex-row sm:items-center">
        {showApply && (
          <button
            type="button"
            onClick={go("/apply")}
            className="h-9 rounded-lg bg-surface-accent hover:bg-surface-accentHover px-3.5 text-[13px] text-white"
          >
            참가 신청
          </button>
        )}
        {showApproval && (
          <button
            type="button"
            onClick={go("/applications")}
            className={`h-9 whitespace-nowrap rounded-lg border bg-surface-chip px-3.5 text-[13px] ${
              competition.pendingCount > 0
                ? "border-blueText text-blueText"
                : "border-surface-cardBorder text-primary1"
            }`}
          >
            {approvalLabel}
          </button>
        )}
      </div>
    </div>
  );
};

export default CompetitionCard;
