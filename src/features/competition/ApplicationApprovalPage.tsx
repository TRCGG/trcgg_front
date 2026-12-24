"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import usePathParams from "@/hooks/navigation/usePathParams";
import parsePositiveInt from "@/utils/parsePositiveInt";
import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ApplicationListSkeleton } from "@/features/competition/CompetitionSkeletons";
import AuthCheckError from "@/components/ui/AuthCheckError";
import LoginRequired from "@/components/ui/LoginRequired";
import LoadErrorCard from "@/components/ui/LoadErrorCard";
import TextCard from "@/components/ui/TextCard";
import usePageHeader from "@/hooks/common/usePageHeader";
import useCompetitionDetail from "@/hooks/competition/useCompetitionDetail";
import useCompetitionApplications from "@/hooks/competition/useCompetitionApplications";
import { canManageGuild } from "@/data/types/guildMember";
import { CompetitionApplicationStatus } from "@/data/types/competition";
import { decideApplications, exportApplicationsCsv } from "@/services/competition";
import saveBlob from "@/utils/saveBlob";
import ApplicationTable from "@/features/competition/ApplicationTable";
import { APPLICATION_TABS } from "@/features/competition/competitionMeta";
import { competitionErrorMessage } from "@/features/competition/competitionErrors";
import useInvalidateCompetitions from "@/hooks/competition/useInvalidateCompetitions";
import Toast from "@/components/ui/Toast";
import useToastMessage from "@/hooks/common/useToastMessage";
import { ButtonSpinner } from "@/features/clanManage/ClanUi";

/** 백엔드 decideApplicationsSchema가 한 요청에 200건까지만 받는다. */
const DECIDE_CHUNK = 200;

interface BulkAction {
  label: string;
  to: CompetitionApplicationStatus;
}

interface DecideVars {
  ids: number[];
  from: CompetitionApplicationStatus;
  to: CompetitionApplicationStatus;
  isUndo?: boolean;
}

const DONE_MESSAGE: Record<CompetitionApplicationStatus, (count: number) => string> = {
  APPROVED: (count) => `${count}건을 승인했습니다.`,
  REJECTED: (count) => `${count}건을 거절했습니다.`,
  PENDING: (count) => `${count}건을 대기로 옮겼습니다.`,
};

// 승인 탭에는 주 액션이 없다. 로스터 편성으로 가는 버튼이 상단에 항상 있어 중복이었다.
const BULK_ACTIONS: Record<
  CompetitionApplicationStatus,
  { primary?: BulkAction; secondary: BulkAction }
> = {
  PENDING: {
    primary: { label: "선택 승인", to: "APPROVED" },
    secondary: { label: "선택 거절", to: "REJECTED" },
  },
  APPROVED: {
    secondary: { label: "승인 취소", to: "PENDING" },
  },
  REJECTED: {
    primary: { label: "선택 승인", to: "APPROVED" },
    secondary: { label: "대기로 되돌리기", to: "PENDING" },
  },
};

const ApplicationApprovalPage = () => {
  const router = useRouter();
  const { params } = usePathParams("/competitions/[competitionId]");
  const validId = parsePositiveInt(params.competitionId);

  const [tab, setTab] = useState<CompetitionApplicationStatus>("PENDING");
  const [checkedIds, setCheckedIds] = useState<Set<number>>(new Set());
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const invalidateCompetitions = useInvalidateCompetitions();
  const toast = useToastMessage();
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

  const { competition } = useCompetitionDetail(guildId, validId);
  const {
    applications,
    isLoadingError: listError,
    isLoading: isLoadingApplications,
    refetch: refetchApplications,
  } = useCompetitionApplications(guildId, validId);

  const counts = useMemo(() => {
    const base: Record<CompetitionApplicationStatus, number> = {
      PENDING: 0,
      APPROVED: 0,
      REJECTED: 0,
    };
    applications.forEach((application) => {
      base[application.status] += 1;
    });
    return base;
  }, [applications]);

  const tabRows = useMemo(
    () => applications.filter((application) => application.status === tab),
    [applications, tab]
  );

  // 처리됐거나 다른 운영진이 먼저 옮긴 신청은 이 탭에 없으므로 선택에서도 뺀다.
  const selectedIds = useMemo(
    () => tabRows.filter(({ id }) => checkedIds.has(id)).map(({ id }) => id),
    [tabRows, checkedIds]
  );

  // 탭을 옮기면 다른 상태의 선택이 남아 잘못 처리되는 것을 막는다.
  const changeTab = (next: CompetitionApplicationStatus) => {
    setTab(next);
    setCheckedIds(new Set());
    setErrorMsg(null);
  };

  const toggle = (id: number) =>
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleAll = () =>
    setCheckedIds(
      selectedIds.length > 0 ? new Set() : new Set(tabRows.map((application) => application.id))
    );

  const decideMutation = useMutation({
    mutationFn: async ({ ids, to: status }: DecideVars) => {
      // 200건 제한이 있어 나눠 보낸다.
      for (let i = 0; i < ids.length; i += DECIDE_CHUNK) {
        const chunk = ids.slice(i, i + DECIDE_CHUNK);
        // 한 청크라도 실패하면 예외가 올라가 남은 청크를 보내지 않는다.
        // eslint-disable-next-line no-await-in-loop
        await decideApplications(guildId, validId as number, {
          applicationIds: chunk,
          status,
        });
      }
    },
    onSuccess: async (_, { ids, from, to, isUndo }) => {
      setErrorMsg(null);
      setCheckedIds(new Set());
      await invalidateCompetitions();
      if (isUndo) {
        toast.show("되돌렸습니다.");
        return;
      }
      toast.show(DONE_MESSAGE[to](ids.length), {
        action: {
          label: "되돌리기",
          onClick: () => decideMutation.mutate({ ids, from: to, to: from, isUndo: true }),
        },
      });
    },
    onError: (err) => setErrorMsg(competitionErrorMessage(err)),
  });
  const decide = (vars: DecideVars) => {
    if (decideMutation.isPending) return;
    // 이전 처리의 "되돌리기"가 남아 있으면 두 요청이 겹칠 수 있다.
    toast.hide();
    decideMutation.mutate(vars);
  };

  // Content-Disposition은 CORS exposedHeaders에 없어 읽을 수 없으므로 파일명은 여기서 정한다
  const exportMutation = useMutation({
    mutationFn: () => exportApplicationsCsv(guildId, validId as number),
    onSuccess: (blob) => {
      setErrorMsg(null);
      const name = (competition?.name ?? `competition-${validId}`).replace(/[\\/:*?"<>|]/g, "_");
      saveBlob(blob, `${name}_참가신청.csv`);
      toast.show("참가 신청 목록을 내려받았습니다.");
    },
    onError: (err) => setErrorMsg(competitionErrorMessage(err)),
  });

  const runBulk = (action: BulkAction) => {
    if (selectedIds.length === 0) return;
    decide({ ids: selectedIds, from: tab, to: action.to });
  };

  const pendingVars = decideMutation.isPending ? decideMutation.variables : undefined;
  const pendingIds = useMemo(() => new Set(pendingVars?.ids ?? []), [pendingVars]);
  const isRunning = (action: BulkAction) =>
    pendingVars !== undefined && !pendingVars.isUndo && pendingVars.to === action.to;

  const actions = BULK_ACTIONS[tab];
  const anyChecked = selectedIds.length > 0;

  const renderBody = () => {
    if (isAuthPending || isLoadingGuilds) return <ApplicationListSkeleton />;
    if (isAuthError) return <AuthCheckError />;
    if (!isLoggedIn) return <LoginRequired />;
    if (!hasOwnGuild) return <TextCard text="소속된 클랜이 없습니다" />;
    if (!isMember) return <TextCard text="소속된 클랜에서만 이용할 수 있습니다" />;
    if (!isManager) return <TextCard text="운영진 전용 화면입니다. 접근 권한이 없습니다." />;
    if (validId === null) return <TextCard text="잘못된 대회 주소입니다" />;
    if (isLoadingApplications) return <ApplicationListSkeleton />;
    if (listError) {
      return (
        <LoadErrorCard message="신청 목록을 불러오지 못했습니다." onRetry={refetchApplications} />
      );
    }

    return (
      <>
        <div
          role="tablist"
          aria-label="신청 상태"
          className="flex items-center gap-6 overflow-x-auto border-b border-surface-rowLine [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {APPLICATION_TABS.map((item) => {
            const active = item.status === tab;
            return (
              <button
                key={item.status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => changeTab(item.status)}
                className={`-mb-px whitespace-nowrap border-b-2 pb-3 pt-1 text-[15px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueText ${
                  active
                    ? "border-surface-heading font-semibold text-surface-heading"
                    : "border-transparent text-surface-muted hover:text-surface-heading"
                }`}
              >
                {item.label}{" "}
                <span className="font-normal tabular-nums text-surface-muted">
                  {counts[item.status]}
                </span>
              </button>
            );
          })}
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-redLighten bg-redDarken px-3.5 py-3 text-sm text-redText">
            {errorMsg}
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-surface-cardBorder bg-surface-card">
          {/* 일괄 처리 막대를 표 바로 위, 같은 카드 안에 둬서 아래 체크한 행에 적용된다는 걸 보여 준다. */}
          <div className="flex min-h-[52px] flex-wrap items-center gap-3 border-b border-surface-rowLine px-4 py-2.5">
            <span className="text-[13px] text-surface-muted" aria-live="polite">
              {anyChecked ? (
                <>
                  <b className="font-semibold tabular-nums text-surface-accentText">
                    {selectedIds.length}건
                  </b>{" "}
                  선택됨
                </>
              ) : (
                "처리할 신청서를 아래에서 체크하세요."
              )}
            </span>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => runBulk(actions.secondary)}
                disabled={!anyChecked || decideMutation.isPending}
                aria-busy={isRunning(actions.secondary)}
                className="inline-flex h-[34px] items-center gap-2 rounded-lg border border-surface-chipBorder bg-surface-chip px-3.5 text-[13px] text-primary1 transition-colors hover:enabled:border-surface-hoverBorder disabled:cursor-not-allowed disabled:opacity-40 aria-busy:opacity-70"
              >
                {isRunning(actions.secondary) && <ButtonSpinner />}
                {actions.secondary.label}
              </button>
              {actions.primary && (
                <button
                  type="button"
                  onClick={() => runBulk(actions.primary as BulkAction)}
                  disabled={!anyChecked || decideMutation.isPending}
                  aria-busy={isRunning(actions.primary)}
                  className="inline-flex h-[34px] items-center gap-2 rounded-lg bg-surface-accent px-4 text-[13px] text-white transition-colors hover:enabled:bg-surface-accentHover disabled:cursor-not-allowed disabled:opacity-40 aria-busy:opacity-70"
                >
                  {isRunning(actions.primary) && <ButtonSpinner />}
                  {actions.primary.label}
                </button>
              )}
            </div>
          </div>
          <ApplicationTable
            applications={tabRows}
            checkedIds={checkedIds}
            pendingIds={pendingIds}
            onToggle={toggle}
            onToggleAll={toggleAll}
            emptyLabel={`${
              APPLICATION_TABS.find((item) => item.status === tab)?.label ?? ""
            } 상태인 신청서가 없습니다`}
          />
          <p className="border-t border-surface-rowLine px-4 py-2.5 text-xs leading-relaxed text-surface-muted">
            승인된 신청자 명단은 <span className="text-primary1">전체 공개</span>되며 로스터 편성
            화면의 신청자 풀에 나타납니다. 거절된 신청자는 대기열에 남아 재승인할 수 있습니다.
          </p>
        </div>
      </>
    );
  };

  return (
    <>
      <div className="mx-auto w-full md:max-w-[1080px]">
        <main className="mb-10 mt-7 flex flex-col gap-4 px-4 md:px-0">
          <Link
            href="/competitions"
            className="self-start text-[13px] text-primary2 hover:text-primary1"
          >
            ← 대회 목록
          </Link>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-[26px] font-semibold tracking-[-0.4px] text-surface-heading">
                참가 신청 승인
              </h1>
              <p className="mt-2 break-words text-sm leading-[1.6] text-surface-muted">
                {competition ? `${competition.name} · ` : ""}대기 {counts.PENDING}건 · 체크한
                신청서를 한 번에 처리합니다.
              </p>
            </div>
            {validId !== null && isManager && (
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => exportMutation.mutate()}
                  disabled={exportMutation.isPending}
                  aria-busy={exportMutation.isPending}
                  className="inline-flex h-[38px] items-center gap-2 rounded-lg border border-surface-chipBorder bg-surface-chip px-4 text-[13px] text-primary1 transition-colors hover:enabled:border-surface-hoverBorder disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {exportMutation.isPending && <ButtonSpinner />}
                  {exportMutation.isPending ? "내려받는 중" : "엑셀 다운로드"}
                </button>
                <button
                  type="button"
                  onClick={() => router.push(`/competitions/${validId}/roster`)}
                  className="h-[38px] rounded-lg border border-surface-chipBorder bg-surface-chip px-4 text-[13px] text-primary1"
                >
                  로스터 편성으로
                </button>
              </div>
            )}
          </div>
          {renderBody()}
        </main>
      </div>
      <Toast toast={toast} />
    </>
  );
};

export default ApplicationApprovalPage;
