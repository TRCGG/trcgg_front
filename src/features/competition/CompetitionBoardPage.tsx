"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import usePathParams from "@/hooks/navigation/usePathParams";
import parsePositiveInt from "@/utils/parsePositiveInt";
import useQueryParams from "@/hooks/navigation/useQueryParams";
import useShallowRouter from "@/hooks/navigation/useShallowRouter";
import { currentPathWithQuery } from "@/utils/urlPath";
import { useState } from "react";
import { useMutation, useQueries, useQueryClient } from "@tanstack/react-query";
import { Position } from "@/services/statistics";
import {
  CompetitionBoardSkeleton,
  CompetitionStatsSkeleton,
} from "@/features/competition/CompetitionSkeletons";
import AuthCheckError from "@/components/ui/AuthCheckError";
import LoginRequired from "@/components/ui/LoginRequired";
import LoadErrorCard from "@/components/ui/LoadErrorCard";
import TextCard from "@/components/ui/TextCard";
import Modal, { SURFACE_PANEL_CLASS } from "@/components/modal/Modal";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import usePageHeader from "@/hooks/common/usePageHeader";
import useCompetitionDetail from "@/hooks/competition/useCompetitionDetail";
import { canManageGuild } from "@/data/types/guildMember";
import {
  assignMatchTeams,
  changeCompetitionStatus,
  changeMatchGameType,
  getCompetitionMatches,
  getCompetitionUserStatistics,
  getStandings,
  getTeams,
  removeCompetition,
  updateCompetition,
  updateTeam,
} from "@/services/competition";
import { deleteReplay } from "@/services/replay";
import ReplayUploadModal from "@/features/competition/ReplayUploadModal";
import BoardHeader from "@/features/competition/BoardHeader";
import BoardRosterTab from "@/features/competition/BoardRosterTab";
import BoardMatchesTab, { GameTypeChangeResult } from "@/features/competition/BoardMatchesTab";
import BoardStandingsTab from "@/features/competition/BoardStandingsTab";
import BoardStatsTab from "@/features/competition/BoardStatsTab";
import { competitionErrorMessage } from "@/features/competition/competitionErrors";
import useLastNonNull from "@/hooks/common/useLastNonNull";
import useInvalidateCompetitions from "@/hooks/competition/useInvalidateCompetitions";
import useCompetitionChampionStats from "@/hooks/competition/useCompetitionChampionStats";
import {
  COMPETITION_STATUS_VALUES,
  CompetitionGameType,
  CompetitionMatchTeamItem,
  CompetitionStatus,
} from "@/data/types/competition";
import {
  canTransition,
  getCompetitionStatusMeta,
  transitionWarning,
} from "@/features/competition/competitionMeta";
import { STALE_TIME } from "@/constants/staleTime";

const BOARD_TABS = [
  { key: "roster", label: "팀 로스터" },
  { key: "matches", label: "경기 결과" },
  { key: "standing", label: "팀 순위표" },
  { key: "stats", label: "대회 통계" },
] as const;

type BoardTab = (typeof BOARD_TABS)[number]["key"];

const isBoardTab = (value: unknown): value is BoardTab =>
  BOARD_TABS.some((tab) => tab.key === value);

const CompetitionBoardPage = () => {
  const router = useRouter();
  const shallowRouter = useShallowRouter();
  const { params: query } = useQueryParams();
  const { params } = usePathParams("/competitions/[competitionId]");
  const validId = parsePositiveInt(params.competitionId);

  // 탭을 URL 쿼리로 승격 — 딥링크·새로고침·뒤로가기 대응. 잘못된 값은 roster로 폴백.
  const tabParam = query.get("tab");
  const activeTab: BoardTab = isBoardTab(tabParam) ? tabParam : "roster";

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [endModalOpen, setEndModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editApproval, setEditApproval] = useState(true);
  const [editStatus, setEditStatus] = useState<CompetitionStatus>("RECRUITING");
  const [winnerTeamId, setWinnerTeamId] = useState<number | null>(null);
  const [confirmName, setConfirmName] = useState("");
  const [deletingMatchId, setDeletingMatchId] = useState<string | null>(null);
  const [assignTarget, setAssignTarget] = useState<CompetitionMatchTeamItem | null>(null);
  const [deleteMatchTarget, setDeleteMatchTarget] = useState<CompetitionMatchTeamItem | null>(null);
  const shownAssignTarget = useLastNonNull(assignTarget);
  const shownDeleteMatch = useLastNonNull(deleteMatchTarget);
  const [assignBlue, setAssignBlue] = useState<number | null>(null);
  const [assignRed, setAssignRed] = useState<number | null>(null);
  const [championPosition, setChampionPosition] = useState<Position>("ALL");

  const invalidateCompetitions = useInvalidateCompetitions();
  const queryClient = useQueryClient();
  const {
    memberGuildId: guildId,
    isMember,
    hasOwnGuild,
    isLoggedIn,
    isAuthPending,
    isAuthError,
    uploadNick,
    currentRole,
    canUploadReplay,
    isLoadingGuilds,
  } = usePageHeader();
  const isManager = canManageGuild(currentRole);

  const {
    competition,
    isLoading: isLoadingDetail,
    isLoadFailed: isDetailFailed,
    refetch: refetchDetail,
  } = useCompetitionDetail(guildId, validId);

  const enabled = !!guildId && validId !== null;
  // 탭을 옮길 때마다 다시 받지 않도록 네 소스를 함께 캐싱한다.
  const [teamsQuery, matchesQuery, standingsQuery, userStatsQuery] = useQueries({
    queries: [
      {
        queryKey: ["competitionTeams", guildId, validId],
        queryFn: () => getTeams(guildId, validId as number),
        enabled,
        staleTime: STALE_TIME.SECONDS_30,
      },
      {
        queryKey: ["competitionMatches", guildId, validId],
        queryFn: () => getCompetitionMatches(guildId, validId as number),
        enabled,
        staleTime: STALE_TIME.SECONDS_30,
      },
      {
        queryKey: ["competitionStandings", guildId, validId],
        queryFn: () => getStandings(guildId, validId as number),
        enabled,
        staleTime: STALE_TIME.SECONDS_30,
      },
      {
        queryKey: ["competitionUserStats", guildId, validId],
        queryFn: () => getCompetitionUserStatistics(guildId, validId as number, { limit: 500 }),
        enabled: enabled && activeTab === "stats",
        staleTime: STALE_TIME.MINUTE_1,
      },
    ],
  });

  const teams = teamsQuery.data ?? [];
  const matches = matchesQuery.data ?? [];
  const standings = standingsQuery.data ?? null;
  const userStats = userStatsQuery.data ?? [];
  const championStatsQuery = useCompetitionChampionStats(
    guildId,
    validId,
    championPosition,
    activeTab === "stats"
  );
  const currentWinner = teams.find((team) => team.isWinner) ?? null;
  const currentWinnerId = currentWinner?.id ?? null;

  const changeTab = (tab: BoardTab) => shallowRouter.push(currentPathWithQuery({ tab }));

  // 지역 refetch만 하면 대회 목록의 신청 수·팀 수·경기 수가 staleTime 동안 어긋난다.
  // 대회 관련 쿼리를 통째로 무효화해 어느 화면으로 나가도 숫자가 맞게 둔다.
  const refreshAll = () => invalidateCompetitions();

  // 상태 전이는 PATCH /status 하나로 통일한다. /close는 봇 !대회종료용 별칭이라
  // 웹에서 부를 이유가 없고, 이름 때문에 "모집 마감"으로 오해해 RECRUITING에서
  // CLOSED로 보내다 409 competition-invalid-transition이 났었다.
  const lifecycleMutation = useMutation({
    mutationFn: (to: CompetitionStatus) => changeCompetitionStatus(guildId, validId as number, to),
    onSuccess: async () => {
      setErrorMsg(null);
      setEndModalOpen(false);
      await refreshAll();
    },
    onError: (err) => setErrorMsg(competitionErrorMessage(err)),
  });

  // 우승팀은 대회가 아니라 팀에 붙는다. true로 지정하면 서버가 이전 우승팀을 해제한다.
  const applyWinner = async (next: number | null) => {
    if (next === currentWinnerId) return;
    if (next !== null) {
      await updateTeam(guildId, validId as number, next, { isWinner: true });
    } else if (currentWinnerId !== null) {
      await updateTeam(guildId, validId as number, currentWinnerId, { isWinner: false });
    }
  };

  const endMutation = useMutation({
    mutationFn: async () => {
      await changeCompetitionStatus(guildId, validId as number, "CLOSED");
      // 종료된 대회도 우승팀만은 바꿀 수 있어, 상태를 먼저 확정한다
      await applyWinner(winnerTeamId);
    },
    onSuccess: () => {
      setErrorMsg(null);
      setEndModalOpen(false);
    },
    onError: (err) => setErrorMsg(competitionErrorMessage(err)),
    // 종료만 되고 우승팀 지정이 실패해도 화면은 종료 상태를 보여야 한다
    onSettled: () => refreshAll(),
  });

  const editMutation = useMutation({
    // 이름·승인 여부는 PATCH /:id, 상태는 PATCH /:id/status로 엔드포인트가 나뉘어 있다.
    // 이름 변경이 상태 변경 실패에 묻히지 않도록 먼저 보낸다.
    mutationFn: async () => {
      const current = competition;
      const detailChanged =
        !!current &&
        (editName.trim() !== current.name || editApproval !== current.approvalRequired);
      if (detailChanged) {
        // 실패하면 예외가 올라가 상태 변경까지 가지 않는다.
        await updateCompetition(guildId, validId as number, {
          name: editName.trim(),
          approvalRequired: editApproval,
        });
      }
      if (current && editStatus !== current.status) {
        await changeCompetitionStatus(guildId, validId as number, editStatus);
      }
      if (editStatus === "CLOSED") {
        await applyWinner(winnerTeamId);
      }
      // 바뀐 것이 없으면 update가 400 competition-update-empty를 주므로 호출하지 않는다.
    },
    onSuccess: async () => {
      setErrorMsg(null);
      setEditModalOpen(false);
      await refreshAll();
    },
    onError: (err) => setErrorMsg(competitionErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: () => removeCompetition(guildId, validId as number, confirmName.trim()),
    onSuccess: async () => {
      setDeleteModalOpen(false);
      // 지운 대회가 목록 캐시에 남지 않게 무효화한 뒤 이동한다.
      await refreshAll();
      router.push("/competitions");
    },
    onError: (err) => setErrorMsg(competitionErrorMessage(err)),
  });

  const deleteMatchMutation = useMutation({
    mutationFn: (customMatchId: string) => deleteReplay(guildId, customMatchId),
    onSuccess: async () => {
      setDeletingMatchId(null);
      setErrorMsg(null);
      await refreshAll();
    },
    onError: () => {
      setDeletingMatchId(null);
      setErrorMsg("경기 삭제에 실패했습니다. 잠시 후 다시 시도해주세요.");
    },
  });

  /** 백엔드 zod가 한 요청에 100건까지만 받는다. */
  const GAME_TYPE_CHUNK = 100;

  const gameTypeMutation = useMutation({
    mutationFn: async ({
      ids,
      gameType,
    }: {
      ids: string[];
      gameType: CompetitionGameType;
    }): Promise<GameTypeChangeResult & { changedIds: string[] }> => {
      const changedIds: string[] = [];
      let skipped = 0;
      for (let i = 0; i < ids.length; i += GAME_TYPE_CHUNK) {
        const chunk = ids.slice(i, i + GAME_TYPE_CHUNK);
        // 한 청크라도 실패하면 예외가 올라가 남은 청크를 보내지 않는다.
        // eslint-disable-next-line no-await-in-loop
        const result = await changeMatchGameType(guildId, validId as number, {
          customMatchIds: chunk,
          gameType,
        });
        changedIds.push(...(result?.changed ?? []));
        // 이미 그 유형이던 경기는 서버가 skipped로 빼고 성공으로 응답한다.
        skipped += result?.skipped?.length ?? 0;
      }
      return { gameType, changed: changedIds.length, skipped, changedIds };
    },
    onSuccess: ({ gameType, changedIds }) => {
      setErrorMsg(null);
      // 전체 재조회는 여러 쿼리를 다시 받아 몇 초 걸린다. 목록 배지는 응답 즉시 바꾸고
      // 재조회는 기다리지 않는다 — 기다리면 그동안 적용됐는지 알 수 없다.
      const changed = new Set(changedIds);
      queryClient.setQueryData<CompetitionMatchTeamItem[]>(
        ["competitionMatches", guildId, validId],
        (prev) =>
          prev?.map((match) => (changed.has(match.customMatchId) ? { ...match, gameType } : match))
      );
      refreshAll();
    },
    onError: (err) => {
      setErrorMsg(competitionErrorMessage(err));
      // 앞 청크는 이미 바뀌었을 수 있다.
      refreshAll();
    },
  });

  const assignMutation = useMutation({
    mutationFn: () =>
      assignMatchTeams(
        guildId,
        validId as number,
        (assignTarget as CompetitionMatchTeamItem).customMatchId,
        {
          blue: assignBlue,
          red: assignRed,
        }
      ),
    onSuccess: async () => {
      setErrorMsg(null);
      setAssignTarget(null);
      await refreshAll();
    },
    onError: (err) => setErrorMsg(competitionErrorMessage(err)),
  });

  // 바꾼 것이 없으면 저장을 막는다. 백엔드도 빈 PATCH를 400으로 거절한다.
  const editDirty =
    !!competition &&
    (editName.trim() !== competition.name ||
      editApproval !== competition.approvalRequired ||
      editStatus !== competition.status ||
      (editStatus === "CLOSED" && winnerTeamId !== currentWinnerId));

  const busy =
    lifecycleMutation.isPending ||
    endMutation.isPending ||
    deleteMutation.isPending ||
    editMutation.isPending;

  const renderWinnerSelect = (id: string) => (
    <label className="flex flex-col gap-1.5" htmlFor={id}>
      <span className="text-xs text-primary2">우승팀 (선택)</span>
      <select
        id={id}
        value={winnerTeamId ?? ""}
        onChange={(e) => setWinnerTeamId(e.target.value === "" ? null : Number(e.target.value))}
        disabled={teams.length === 0}
        className="h-10 rounded-xl border border-surface-cardBorder bg-surface-card px-3 text-base text-primary1 outline-none md:text-sm focus:border-blueText2 disabled:opacity-40"
      >
        <option value="">{teams.length === 0 ? "편성된 팀이 없습니다" : "선택 안 함"}</option>
        {teams.map((team) => (
          <option key={team.id} value={team.id}>
            {team.name}
          </option>
        ))}
      </select>
    </label>
  );

  const tabQueries = {
    roster: [teamsQuery],
    matches: [teamsQuery, matchesQuery],
    standing: [standingsQuery],
    stats: [userStatsQuery],
  }[activeTab];
  const failedTabQueries = tabQueries.filter((tabQuery) => tabQuery.isLoadingError);

  const renderTab = () => {
    if (failedTabQueries.length > 0) {
      return (
        <LoadErrorCard
          message="내용을 불러오지 못했습니다."
          onRetry={() => failedTabQueries.forEach((tabQuery) => tabQuery.refetch())}
        />
      );
    }
    switch (activeTab) {
      case "matches":
        return (
          <BoardMatchesTab
            matches={matches}
            teams={teams}
            guildId={guildId}
            isManager={isManager}
            locked={competition?.status === "CLOSED"}
            deletingId={deletingMatchId}
            changingGameType={gameTypeMutation.isPending}
            onDelete={(match) => setDeleteMatchTarget(match)}
            onChangeGameType={(ids, gameType) => gameTypeMutation.mutateAsync({ ids, gameType })}
            onAssign={(match) => {
              setAssignBlue(match.blueTeamId);
              setAssignRed(match.redTeamId);
              setAssignTarget(match);
            }}
          />
        );
      case "standing":
        return <BoardStandingsTab standings={standings} winnerTeamId={currentWinnerId} />;
      case "stats":
        if (userStatsQuery.isLoading) return <CompetitionStatsSkeleton />;
        return (
          <BoardStatsTab
            users={userStats}
            champions={championStatsQuery.champions}
            championPosition={championPosition}
            onChangeChampionPosition={setChampionPosition}
            isFetchingChampions={championStatsQuery.isFetching || championStatsQuery.isPending}
            onRetryChampions={
              championStatsQuery.isLoadingError ? championStatsQuery.refetch : undefined
            }
            matchCounts={competition ?? null}
          />
        );
      default:
        return <BoardRosterTab teams={teams} />;
    }
  };

  const renderBody = () => {
    if (isAuthPending || isLoadingGuilds) return <CompetitionBoardSkeleton />;
    if (isAuthError) return <AuthCheckError />;
    if (!isLoggedIn) return <LoginRequired />;
    if (!hasOwnGuild) return <TextCard text="소속된 클랜이 없습니다" />;
    if (!isMember) return <TextCard text="소속된 클랜에서만 이용할 수 있습니다" />;
    if (validId === null) return <TextCard text="잘못된 대회 주소입니다" />;
    if (isLoadingDetail) return <CompetitionBoardSkeleton />;
    if (isDetailFailed) {
      return <LoadErrorCard message="대회 정보를 불러오지 못했습니다." onRetry={refetchDetail} />;
    }
    if (!competition) return <TextCard text="대회를 찾을 수 없습니다" />;

    return (
      <>
        <BoardHeader
          competition={competition}
          winnerName={currentWinner?.name ?? null}
          isManager={isManager}
          canUpload={canUploadReplay}
          busy={busy}
          onUpload={() => setUploadModalOpen(true)}
          onCloseApplications={() => lifecycleMutation.mutate("IN_PROGRESS")}
          onEnd={() => {
            setWinnerTeamId(currentWinnerId);
            setEndModalOpen(true);
          }}
          onRoster={() => router.push(`/competitions/${validId}/roster`)}
          onApplications={() => router.push(`/competitions/${validId}/applications`)}
          onEdit={() => {
            setEditName(competition.name);
            setEditApproval(competition.approvalRequired);
            setEditStatus(competition.status);
            setWinnerTeamId(currentWinnerId);
            setEditModalOpen(true);
          }}
          onDelete={() => {
            setConfirmName("");
            setDeleteModalOpen(true);
          }}
        />

        {competition.status === "CLOSED" && (
          <div className="rounded-xl border border-surface-cardBorder bg-surface-card px-4 py-3 text-xs leading-relaxed text-primary2">
            이 대회는 종료되어 최종 순위가 확정되었습니다. 편집은 운영진이 진행중으로 되돌린 뒤에만
            가능합니다.
          </div>
        )}

        {errorMsg && (
          <div className="rounded-lg border border-redLighten bg-redDarken px-3.5 py-3 text-sm text-redText">
            {errorMsg}
          </div>
        )}

        <div
          role="tablist"
          aria-label="대회 현황"
          className="flex items-center gap-6 overflow-x-auto border-b border-surface-rowLine [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {BOARD_TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => changeTab(tab.key)}
                className={`-mb-px whitespace-nowrap border-b-2 pb-3 pt-1 text-[15px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueText ${
                  active
                    ? "border-surface-heading font-semibold text-surface-heading"
                    : "border-transparent text-surface-muted hover:text-surface-heading"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {renderTab()}
      </>
    );
  };

  return (
    <>
      <title>{competition ? `${competition.name} - GMOK` : "대회 현황판 - GMOK"}</title>
      <div className="mx-auto w-full md:max-w-[1080px]">
        <main className="mb-10 mt-7 flex flex-col gap-4 px-4 md:px-0">
          <Link
            href="/competitions"
            className="self-start text-[13px] text-primary2 hover:text-primary1"
          >
            ← 대회 목록
          </Link>
          {renderBody()}
        </main>
      </div>

      <Modal
        label="경기 삭제"
        isOpen={deleteMatchTarget !== null}
        onClose={() => setDeleteMatchTarget(null)}
        panelClassName={SURFACE_PANEL_CLASS}
        animated
      >
        <div className="flex w-[min(300px,calc(100vw-64px))] flex-col gap-3 text-left sm:w-[380px]">
          <h2 className="text-base font-semibold text-redText">이 경기를 삭제할까요?</h2>
          <p className="text-[13px] leading-relaxed text-primary2">
            <span className="text-primary1">
              {shownDeleteMatch?.blueTeamName ?? "미배정"} vs{" "}
              {shownDeleteMatch?.redTeamName ?? "미배정"}
            </span>
            <br />
            경기 기록이 전적·순위표·통계에서 함께 사라집니다. 되돌릴 수 없습니다.
          </p>
          <div className="mt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDeleteMatchTarget(null)}
              className="h-9 flex-1 rounded-xl border border-surface-cardBorder bg-surface-card text-[13px] text-primary2"
            >
              취소
            </button>
            <button
              type="button"
              onClick={() => {
                if (!deleteMatchTarget) return;
                setDeletingMatchId(deleteMatchTarget.customMatchId);
                deleteMatchMutation.mutate(deleteMatchTarget.customMatchId);
                setDeleteMatchTarget(null);
              }}
              disabled={deleteMatchMutation.isPending}
              className="h-9 flex-1 rounded-xl bg-redText text-[13px] font-semibold text-white transition-opacity hover:enabled:opacity-90 disabled:opacity-50"
            >
              삭제
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        label="경기 팀 배정"
        isOpen={assignTarget !== null}
        onClose={() => setAssignTarget(null)}
        panelClassName={SURFACE_PANEL_CLASS}
        animated
      >
        <div className="flex w-[min(300px,calc(100vw-64px))] flex-col gap-3 text-left sm:w-[400px]">
          <h2 className="text-base font-semibold text-primary1">경기 팀 배정</h2>
          <p className="text-xs leading-relaxed text-primary2">
            진영별로 대회 팀을 지정합니다. 한쪽만 팀인 경기(용병전)는 저장되지만 순위표에는 집계되지
            않습니다. 양쪽을 모두 비울 수는 없습니다.
          </p>

          {[
            { side: "blue" as const, label: "블루", value: assignBlue, set: setAssignBlue },
            { side: "red" as const, label: "레드", value: assignRed, set: setAssignRed },
          ].map((item) => (
            <label
              key={item.side}
              className="flex flex-col gap-1.5"
              htmlFor={`assign-${item.side}`}
            >
              <span className="text-xs text-primary2">
                {item.label} 진영
                {item.side === "blue" && shownAssignTarget?.blue.length ? (
                  <span className="text-primary3">
                    {" "}
                    · {shownAssignTarget.blue.map((player) => player.riotName).join(", ")}
                  </span>
                ) : null}
                {item.side === "red" && shownAssignTarget?.red.length ? (
                  <span className="text-primary3">
                    {" "}
                    · {shownAssignTarget.red.map((player) => player.riotName).join(", ")}
                  </span>
                ) : null}
              </span>
              <select
                id={`assign-${item.side}`}
                value={item.value ?? ""}
                onChange={(e) => item.set(e.target.value === "" ? null : Number(e.target.value))}
                className="h-10 rounded-xl border border-surface-cardBorder bg-surface-card px-3 text-base text-primary1 outline-none md:text-sm focus:border-blueText2"
              >
                <option value="">배정 없음 (용병전)</option>
                {teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </select>
            </label>
          ))}

          {assignBlue !== null && assignBlue === assignRed && (
            <p className="text-xs text-redText">같은 팀을 양쪽 진영에 둘 수 없습니다.</p>
          )}

          <div className="mt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAssignTarget(null)}
              className="h-9 flex-1 rounded-xl border border-surface-cardBorder bg-surface-card text-[13px] text-primary2"
            >
              취소
            </button>
            <button
              type="button"
              onClick={() => assignMutation.mutate()}
              disabled={
                assignMutation.isPending ||
                (assignBlue === null && assignRed === null) ||
                (assignBlue !== null && assignBlue === assignRed)
              }
              className="h-9 flex-1 rounded-lg bg-surface-accent hover:bg-surface-accentHover text-[13px] text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {assignMutation.isPending ? "저장 중..." : "저장"}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        label="대회 수정"
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        panelClassName={SURFACE_PANEL_CLASS}
        animated
      >
        <div className="flex w-[min(300px,calc(100vw-64px))] flex-col gap-3 text-left sm:w-[380px]">
          <h2 className="text-base font-semibold text-primary1">대회 수정</h2>
          <label className="flex flex-col gap-1.5" htmlFor="edit-competition-name">
            <span className="text-xs text-primary2">대회 제목</span>
            <input
              id="edit-competition-name"
              value={editName}
              onChange={(e) => setEditName(e.target.value.slice(0, 64))}
              className="h-10 rounded-xl border border-surface-cardBorder bg-surface-card px-3 text-base text-primary1 outline-none md:text-sm focus:border-blueText2"
            />
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <ToggleSwitch
              checked={editApproval}
              onChange={() => setEditApproval((prev) => !prev)}
              ariaLabel="참가 신청 승인 필요"
            />
            <span className="text-sm text-primary1">참가 신청 승인 필요</span>
          </div>
          <p className="text-xs leading-relaxed text-primary2">
            {editApproval
              ? "신청은 대기 상태로 접수되고, 운영진이 승인한 신청자만 로스터에 편성됩니다."
              : "신청이 즉시 확정됩니다. 이미 대기 중인 신청은 그대로 남습니다."}
          </p>
          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-primary2">대회 상태</span>
            <div className="flex flex-col gap-1.5 sm:flex-row">
              {COMPETITION_STATUS_VALUES.map((status) => {
                const meta = getCompetitionStatusMeta(status);
                const allowed = competition ? canTransition(competition.status, status) : false;
                const active = editStatus === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setEditStatus(status)}
                    disabled={!allowed}
                    className={`flex-1 rounded-lg border px-3 py-2 text-[13px] font-semibold disabled:cursor-not-allowed disabled:opacity-35 ${
                      active
                        ? "border-blueText bg-blue text-primary1"
                        : "border-surface-cardBorder bg-surface-card text-primary2"
                    }`}
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>
            {competition && transitionWarning(competition.status, editStatus) && (
              <p className="rounded-lg border border-yellow/30 bg-yellow/[0.08] px-3 py-2 text-xs leading-relaxed text-yellow">
                {transitionWarning(competition.status, editStatus)}
              </p>
            )}
          </div>
          {editStatus === "CLOSED" && renderWinnerSelect("edit-winner-team")}
          <div className="mt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="h-9 flex-1 rounded-xl border border-surface-cardBorder bg-surface-card text-[13px] text-primary2"
            >
              취소
            </button>
            <button
              type="button"
              onClick={() => editMutation.mutate()}
              disabled={busy || editName.trim().length === 0 || !editDirty}
              className="h-9 flex-1 rounded-lg bg-surface-accent hover:bg-surface-accentHover text-[13px] text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {editMutation.isPending ? "저장 중..." : "저장"}
            </button>
          </div>
        </div>
      </Modal>

      {competition && (
        <ReplayUploadModal
          isOpen={uploadModalOpen}
          onClose={() => setUploadModalOpen(false)}
          guildId={guildId}
          competitionId={competition.id}
          competitionName={competition.name}
          isInProgress={competition.status === "IN_PROGRESS"}
          nick={uploadNick ?? ""}
          onUploaded={invalidateCompetitions}
        />
      )}

      <Modal
        label="대회 종료"
        isOpen={endModalOpen}
        onClose={() => setEndModalOpen(false)}
        panelClassName={SURFACE_PANEL_CLASS}
        animated
      >
        <div className="flex w-[min(300px,calc(100vw-64px))] flex-col gap-3 text-left sm:w-[380px]">
          <h2 className="text-base font-semibold text-primary1">대회를 종료할까요?</h2>
          <p className="text-[13px] leading-relaxed text-primary2">
            최종 순위가 확정되고 로스터·경기 편집이 잠깁니다. 운영진이 진행중으로 되돌리면 다시
            편집할 수 있습니다. 우승팀은 종료 후에도 대회 수정에서 바꿀 수 있습니다.
          </p>
          {renderWinnerSelect("end-winner-team")}
          <div className="mt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEndModalOpen(false)}
              className="h-9 flex-1 rounded-xl border border-surface-cardBorder bg-surface-card text-[13px] text-primary2"
            >
              취소
            </button>
            <button
              type="button"
              onClick={() => endMutation.mutate()}
              disabled={busy}
              className="h-9 flex-1 rounded-lg bg-surface-accent hover:bg-surface-accentHover text-[13px] text-white disabled:opacity-50"
            >
              {endMutation.isPending ? "처리 중..." : "대회 종료"}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        label="대회 삭제"
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        panelClassName={SURFACE_PANEL_CLASS}
        animated
      >
        <div className="flex w-[min(300px,calc(100vw-64px))] flex-col gap-3 text-left sm:w-[380px]">
          <h2 className="text-base font-semibold text-redText">대회를 삭제할까요?</h2>
          <p className="break-words text-[13px] leading-relaxed text-primary2">
            대회에 속한 경기까지 함께 삭제됩니다. 되돌릴 수 없습니다. 확인을 위해 대회명{" "}
            <span className="text-primary1">{competition?.name}</span>을 그대로 입력해 주세요.
          </p>
          <input
            value={confirmName}
            onChange={(e) => setConfirmName(e.target.value)}
            placeholder={competition?.name ?? ""}
            aria-label="삭제할 대회 이름 확인"
            className="h-10 rounded-xl border border-surface-cardBorder bg-surface-card px-3 text-base text-primary1 outline-none md:text-sm focus:border-redLighten"
          />
          <div className="mt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="h-9 flex-1 rounded-xl border border-surface-cardBorder bg-surface-card text-[13px] text-primary2"
            >
              취소
            </button>
            <button
              type="button"
              onClick={() => deleteMutation.mutate()}
              disabled={busy || confirmName.trim() !== competition?.name}
              className="h-9 flex-1 rounded-xl bg-redText text-[13px] font-semibold text-white transition-opacity hover:enabled:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {deleteMutation.isPending ? "삭제 중..." : "삭제"}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default CompetitionBoardPage;
