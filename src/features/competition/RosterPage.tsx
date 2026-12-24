"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import usePathParams from "@/hooks/navigation/usePathParams";
import parsePositiveInt from "@/utils/parsePositiveInt";
import { useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { RosterSkeleton } from "@/features/competition/CompetitionSkeletons";
import AuthCheckError from "@/components/ui/AuthCheckError";
import LoginRequired from "@/components/ui/LoginRequired";
import LoadErrorCard from "@/components/ui/LoadErrorCard";
import TextCard from "@/components/ui/TextCard";
import usePageHeader from "@/hooks/common/usePageHeader";
import useLeaveWarning, { confirmLeave } from "@/hooks/common/useLeaveWarning";
import useExpiryDraft from "@/hooks/auth/useExpiryDraft";
import useCompetitionDetail from "@/hooks/competition/useCompetitionDetail";
import useCompetitionApplications from "@/hooks/competition/useCompetitionApplications";
import useRosterDraft, {
  RosterSlotMember,
  approvedApplicants,
} from "@/hooks/competition/useRosterDraft";
import { canManageGuild } from "@/data/types/guildMember";
import { CompetitionApplicationItem, CompetitionTeamWithRoster } from "@/data/types/competition";
import { getTeams, saveRoster } from "@/services/competition";
import DangerConfirmDialog from "@/features/competition/DangerConfirmDialog";
import RosterPool from "@/features/competition/RosterPool";
import RosterTeamCard from "@/features/competition/RosterTeamCard";
import { competitionErrorMessage } from "@/features/competition/competitionErrors";
import useInvalidateCompetitions from "@/hooks/competition/useInvalidateCompetitions";
import { STALE_TIME } from "@/constants/staleTime";

const toSlotMember = (applicant: CompetitionApplicationItem): RosterSlotMember => ({
  playerCode: applicant.playerCode,
  riotName: applicant.riotName,
  riotNameTag: applicant.riotNameTag,
  position: applicant.mainPosition,
});

const RosterPage = () => {
  const router = useRouter();
  const { params } = usePathParams("/competitions/[competitionId]");
  const validId = parsePositiveInt(params.competitionId);

  const [picked, setPicked] = useState<CompetitionApplicationItem | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isClearOpen, setIsClearOpen] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  // 드래그 중인 대상. HTML5 dataTransfer에 객체를 담을 수 없어 ref로 들고 간다.
  const draggingRef = useRef<RosterSlotMember | null>(null);

  const invalidateCompetitions = useInvalidateCompetitions();
  const {
    memberGuildId: guildId,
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
    competition,
    isLoading: isLoadingDetail,
    isLoadFailed: isDetailFailed,
    refetch: refetchDetail,
  } = useCompetitionDetail(guildId, validId);
  const {
    applications,
    isLoadingError: isApplicationsFailed,
    isLoading: isLoadingApplications,
    refetch: refetchApplications,
  } = useCompetitionApplications(guildId, validId);

  const enabled = !!guildId && validId !== null;
  const {
    data: teamsRes,
    isLoadingError: isTeamsFailed,
    refetch: refetchTeams,
  } = useQuery<CompetitionTeamWithRoster[]>({
    queryKey: ["competitionTeams", guildId, validId],
    queryFn: () => getTeams(guildId, validId as number),
    enabled,
    staleTime: STALE_TIME.SECONDS_30,
  });
  const draft = useRosterDraft(teamsRes ?? [], !!teamsRes);
  const applicants = approvedApplicants(applications);
  // 종료된 대회는 편집이 잠긴다.
  const locked = competition?.status === "CLOSED";

  useLeaveWarning(draft.isDirty && isLoggedIn);
  useExpiryDraft({
    name: `roster:${validId}`,
    values: { teams: draft.teams, savedVersion: draft.savedVersion },
    isDirty: draft.isDirty,
    isReady: !!teamsRes,
    onRestore: ({ teams, savedVersion }) => {
      // 그 사이 다른 운영진이 저장했다면, 옛 초안을 저장할 때 새로 생긴 팀이 지워진다.
      if (savedVersion === draft.savedVersion) draft.restore(teams);
      else {
        setErrorMsg(
          "로그인이 만료된 사이 편성이 바뀌어, 작성하던 내용 대신 저장된 편성을 불러왔습니다."
        );
      }
    },
  });

  const isLoadFailed = isDetailFailed || isApplicationsFailed || isTeamsFailed;
  const retryLoad = () => {
    if (isDetailFailed) refetchDetail();
    if (isApplicationsFailed) refetchApplications();
    if (isTeamsFailed) refetchTeams();
  };

  const saveMutation = useMutation({
    mutationFn: () => saveRoster(guildId, validId as number, draft.toPayload()),
    onSuccess: async () => {
      setErrorMsg(null);
      setSavedAt(new Date().toLocaleTimeString("ko-KR"));
      await invalidateCompetitions();
    },
    onError: (err) => setErrorMsg(competitionErrorMessage(err)),
  });

  const handleSave = () => {
    const invalid = draft.validate();
    if (invalid) {
      setErrorMsg(invalid);
      return;
    }
    setErrorMsg(null);
    saveMutation.mutate();
  };

  const placeMember = (member: RosterSlotMember, teamIndex: number) => {
    draft.place(member, teamIndex);
    setPicked(null);
    draggingRef.current = null;
  };

  const renderEditor = () => (
    <div className="flex flex-col gap-3.5 rounded-xl border border-surface-cardBorder bg-surface-card p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[15px] font-semibold text-primary1">팀 편성</span>
        <span className="text-xs text-primary2">
          배치 {draft.placedCount} / {applicants.length}
        </span>
        <span className="ml-auto text-xs text-primary3">
          칩을 끌어다 놓거나, 칩을 클릭한 뒤 팀을 클릭해 배치 · 팀당 팀장 1명 지정
        </span>
      </div>

      <RosterPool
        applicants={applicants}
        placedCodes={draft.placedCodes}
        picked={picked}
        onPick={setPicked}
        onDragStart={(applicant) => {
          draggingRef.current = toSlotMember(applicant);
        }}
        onDropToPool={() => {
          if (draggingRef.current) draft.unplace(draggingRef.current.playerCode);
          draggingRef.current = null;
        }}
        disabled={locked}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {draft.teams.map((team, index) => (
          <RosterTeamCard
            // 신규 팀은 서버 id가 없어 인덱스를 함께 쓴다.
            key={team.id ?? `new-${index}`}
            team={team}
            index={index}
            hasPicked={picked !== null}
            pickedCode={picked?.playerCode ?? null}
            disabled={locked}
            onRename={(name) => draft.renameTeam(index, name)}
            onRemoveTeam={() => draft.removeTeam(index)}
            onSetCaptain={(playerCode) => draft.setCaptain(index, playerCode)}
            onMemberRemove={(playerCode) => draft.removeMember(index, playerCode)}
            onMemberDragStart={(member) => {
              draggingRef.current = member;
            }}
            onDrop={() => {
              if (draggingRef.current) placeMember(draggingRef.current, index);
            }}
            onAddClick={() => {
              if (!locked && picked) placeMember(toSlotMember(picked), index);
            }}
            onMemberClick={(member) => {
              if (locked) return;
              // 배치는 "여기에 배치" 칸·드롭으로만 한다. 명단 클릭은 선택 전환이다.
              if (picked?.playerCode === member.playerCode) {
                setPicked(null);
                return;
              }
              const source = applicants.find((a) => a.playerCode === member.playerCode);
              if (source) setPicked(source);
            }}
          />
        ))}
        {!locked && (
          <button
            type="button"
            onClick={draft.addTeam}
            disabled={!draft.canAddTeam}
            title={draft.canAddTeam ? undefined : "한 대회에 팀은 20개까지입니다"}
            className="flex min-h-[112px] items-center justify-center gap-2 rounded-lg border border-dashed border-surface-cardBorder bg-surface-rowHover text-[13px] text-primary3 hover:text-primary1 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <svg
              className="h-[15px] w-[15px]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            팀 추가
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-redLighten bg-redDarken px-3.5 py-3 text-sm text-redText">
          {errorMsg}
        </div>
      )}
      {savedAt && !errorMsg && (
        <div className="rounded-lg border border-surface-chipBorder bg-surface-chip px-3.5 py-3 text-sm text-neonGreen">
          {savedAt}에 저장했습니다.
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => confirmLeave() && router.push(`/competitions/${validId}`)}
          className="h-[38px] rounded-lg border border-surface-chipBorder bg-surface-chip px-4 text-sm text-primary2"
        >
          취소
        </button>
        <button
          type="button"
          onClick={() => setIsClearOpen(true)}
          disabled={locked || draft.placedCount === 0}
          className="h-[38px] rounded-lg border border-surface-chipBorder bg-surface-chip px-4 text-sm text-primary1 disabled:opacity-40"
        >
          전체 비우기
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={locked || saveMutation.isPending}
          className="ml-auto h-[38px] rounded-lg bg-surface-accent hover:bg-surface-accentHover px-5 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saveMutation.isPending ? "저장 중..." : "로스터 확정"}
        </button>
      </div>
    </div>
  );

  const renderBody = () => {
    if (isAuthPending || isLoadingGuilds) return <RosterSkeleton />;
    if (isAuthError) return <AuthCheckError />;
    if (!isLoggedIn) return <LoginRequired />;
    if (!hasOwnGuild) return <TextCard text="소속된 클랜이 없습니다" />;
    if (!isMember) return <TextCard text="소속된 클랜에서만 이용할 수 있습니다" />;
    if (!isManager) return <TextCard text="운영진 전용 화면입니다. 접근 권한이 없습니다." />;
    if (validId === null) return <TextCard text="잘못된 대회 주소입니다" />;
    // 저장하면 화면에 없는 팀이 지워지므로, 팀을 받지 못했으면 편성 화면을 열지 않는다.
    if (isLoadFailed) {
      return <LoadErrorCard message="편성 정보를 불러오지 못했습니다." onRetry={retryLoad} />;
    }
    if (isLoadingDetail || !teamsRes || isLoadingApplications) return <RosterSkeleton />;
    if (!competition) return <TextCard text="대회를 찾을 수 없습니다" />;

    return (
      <>
        {locked && (
          <div className="flex items-center gap-2.5 rounded-xl border border-surface-cardBorder bg-surface-card px-4 py-3">
            <svg
              className="h-4 w-4 shrink-0 text-primary2"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 018 0v4" />
            </svg>
            <span className="text-xs leading-relaxed text-primary2">
              종료된 대회입니다 — 로스터가 잠겨 있습니다. 현황판에서 진행중으로 되돌린 뒤 수정할 수
              있습니다.
            </span>
          </div>
        )}
        {renderEditor()}
      </>
    );
  };

  return (
    <div className="mx-auto w-full md:max-w-[1080px]">
      <main className="mb-10 mt-7 flex flex-col gap-4 px-4 md:px-0">
        <Link
          href={validId === null ? "/competitions" : `/competitions/${validId}`}
          className="self-start text-[13px] text-primary2 hover:text-primary1"
        >
          ← 대회 현황판
        </Link>
        <div>
          <h1 className="break-words text-[26px] font-semibold tracking-[-0.4px] text-surface-heading">
            {competition ? `${competition.name} · ` : ""}로스터 편성
          </h1>
          <p className="mt-2 text-sm leading-[1.6] text-surface-muted">
            승인된 참가자 명단으로 팀을 편성합니다. 저장하면 화면의 구성이 그대로 반영되고, 빠진
            팀은 삭제됩니다.
          </p>
        </div>
        {renderBody()}
      </main>
      <DangerConfirmDialog
        label="편성 비우기"
        title="편성을 모두 비울까요?"
        description="모든 팀에서 팀원과 팀장이 빠집니다. 팀은 그대로 남고, ‘로스터 확정’을 눌러야 저장됩니다."
        confirmLabel="전체 비우기"
        isOpen={isClearOpen}
        onClose={() => setIsClearOpen(false)}
        onConfirm={() => {
          draft.clearAll();
          setIsClearOpen(false);
        }}
      />
    </div>
  );
};

export default RosterPage;
