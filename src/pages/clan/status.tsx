import React, { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getGuildMembers, updateMemberStatus } from "@/services/guildMember";
import { GuildMemberRow, MemberStatus } from "@/data/types/guildMember";
import LoadError from "@/components/ui/LoadError";
import ClanManageLayout from "@/features/clanManage/ClanManageLayout";
import { useGuildContext } from "@/hooks/auth/GuildContext";
import { withHash } from "@/features/clanManage/riot";
import { NextPageWithLayout } from "@/data/types/next";
import { formatTimeAgo } from "@/utils/parseTime";
import { STALE_TIME } from "@/constants/staleTime";
import Toast from "@/components/ui/Toast";
import useToastMessage from "@/hooks/common/useToastMessage";
import {
  ButtonSpinner,
  ClanCard,
  ClanEmpty,
  ClanErrorBanner,
  ClanListSkeleton,
  ClanPagination,
  ClanSearchField,
} from "@/features/clanManage/ClanUi";

const PAGE_SIZE = 10;
// 헤더와 행이 같은 열 폭을 써야 해서 한곳에 둔다
const ROW_GRID =
  "grid grid-cols-[20px_1fr_64px_76px] sm:grid-cols-[32px_1fr_140px_120px] gap-2 items-center px-4 sm:px-6";

const keyOf = (m: GuildMemberRow) => `${m.riotName}#${m.riotNameTag}`;

type SortDir = "none" | "desc" | "asc";

const SORT_ICON_PATH: Record<SortDir, string> = {
  none: "M8 9l4-4 4 4M8 15l4 4 4-4",
  desc: "M12 5v14M6 13l6 6 6-6",
  asc: "M12 19V5M6 11l6-6 6 6",
};

const SortIcon = ({ dir }: { dir: SortDir }) => (
  <svg
    aria-hidden="true"
    className="h-3 w-3"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.4}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={SORT_ICON_PATH[dir]} />
  </svg>
);

const SORT_LABEL: Record<SortDir, string> = {
  none: "정렬 안 함",
  desc: "최신순",
  asc: "오래된순",
};

const CheckBox = ({ checked }: { checked: boolean }) => (
  <span
    className={`w-[18px] h-[18px] rounded grid place-items-center border cursor-pointer shrink-0 ${
      checked ? "bg-surface-accent border-surface-accent" : "border-surface-chipBorder"
    }`}
  >
    {checked && (
      <svg
        className="w-3 h-3 text-white"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    )}
  </span>
);

const MemberStatusContent = () => {
  const { guildId } = useGuildContext();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"active" | "left">("active");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortDir>("none");
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [page, setPage] = useState(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pendingKeys, setPendingKeys] = useState<Set<string>>(() => new Set());
  const toast = useToastMessage();

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const membersQuery = useQuery<GuildMemberRow[]>({
    queryKey: ["clanMembers", guildId, "all"],
    queryFn: () => getGuildMembers(guildId, { status: "all", limit: 1000 }),
    enabled: !!guildId,
    staleTime: STALE_TIME.SECONDS_30,
  });

  const all = useMemo(() => membersQuery.data ?? [], [membersQuery.data]);
  const activeCount = all.filter((m) => m.status === "1").length;
  const leftCount = all.filter((m) => m.status === "2").length;
  const isLeftTab = tab === "left";

  const visible = useMemo(() => {
    let list = all.filter((m) => (isLeftTab ? m.status === "2" : m.status === "1"));
    if (search) list = list.filter((m) => m.riotName.toLowerCase().includes(search.toLowerCase()));
    if (sort !== "none") {
      list = [...list].sort((a, b) => {
        const da = new Date(a.updateDate).getTime();
        const db = new Date(b.updateDate).getTime();
        return sort === "asc" ? da - db : db - da;
      });
    }
    return list;
  }, [all, isLeftTab, search, sort]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const paged = useMemo(
    () => visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [visible, page]
  );

  const selectedMembers = visible.filter((m) => selected[keyOf(m)]);
  const allChecked = visible.length > 0 && selectedMembers.length === visible.length;

  const changeTab = (next: "active" | "left") => {
    setTab(next);
    setSelected({});
    setPage(1);
  };

  const toggleSelect = (m: GuildMemberRow) =>
    setSelected((prev) => {
      const next = { ...prev };
      const k = keyOf(m);
      if (next[k]) delete next[k];
      else next[k] = true;
      return next;
    });

  const toggleAll = () =>
    setSelected(() => {
      if (allChecked) return {};
      const next: Record<string, boolean> = {};
      visible.forEach((m) => {
        next[keyOf(m)] = true;
      });
      return next;
    });

  const toggleSort = () =>
    setSort((prev) => {
      if (prev === "none") return "desc";
      if (prev === "desc") return "asc";
      return "none";
    });

  const markPending = (keys: string[], on: boolean) =>
    setPendingKeys((prev) => {
      const next = new Set(prev);
      keys.forEach((k) => (on ? next.add(k) : next.delete(k)));
      return next;
    });

  const applyStatus = async (
    targets: GuildMemberRow[],
    nextStatus: MemberStatus,
    { isUndo = false } = {}
  ) => {
    const runnable = targets.filter((t) => !pendingKeys.has(keyOf(t)));
    if (runnable.length === 0) return;
    const keys = runnable.map(keyOf);
    markPending(keys, true);
    setErrorMsg(null);
    // allSettled로 받아야 일부만 실패했을 때도 나머지 결과를 잃지 않는다.
    const results = await Promise.allSettled(
      runnable.map((t) =>
        updateMemberStatus(guildId, {
          riotName: t.riotName,
          riotNameTag: t.riotNameTag,
          status: nextStatus,
        })
      )
    );
    const succeeded = runnable.filter((_, i) => results[i].status === "fulfilled");
    if (succeeded.length < runnable.length) {
      setErrorMsg("상태 변경 중 일부가 실패했습니다. 잠시 후 다시 시도해주세요.");
    }
    setSelected({});
    await queryClient.invalidateQueries({ queryKey: ["clanMembers", guildId] });
    markPending(keys, false);
    if (succeeded.length === 0) return;
    if (isUndo) {
      toast.show("되돌렸습니다.");
      return;
    }
    const verb = nextStatus === "2" ? "비활성화" : "활성화";
    toast.show(`${succeeded.length}명을 ${verb}했습니다.`, {
      action: {
        label: "되돌리기",
        onClick: () => applyStatus(succeeded, nextStatus === "2" ? "1" : "2", { isUndo: true }),
      },
    });
  };

  const isBulkPending = selectedMembers.some((m) => pendingKeys.has(keyOf(m)));

  const renderRows = () => {
    if (membersQuery.isLoading) {
      return <ClanListSkeleton rows={PAGE_SIZE} label="클랜원 불러오는 중" />;
    }
    if (membersQuery.isLoadingError) {
      return <LoadError message="클랜원을 불러오지 못했습니다." onRetry={membersQuery.refetch} />;
    }
    if (visible.length === 0) {
      return (
        <ClanEmpty>
          {search ? `'${search}'에 해당하는 클랜원이 없습니다.` : "표시할 클랜원이 없습니다."}
        </ClanEmpty>
      );
    }
    return (
      <ul>
        {paged.map((m) => {
          const checked = !!selected[keyOf(m)];
          const left = m.status === "2";
          const isPending = pendingKeys.has(keyOf(m));
          return (
            <li
              key={keyOf(m)}
              className={`${ROW_GRID} h-[56px] border-t border-surface-rowLine first:border-t-0 hover:bg-surface-rowHover transition-colors ${
                checked ? "bg-surface-accentBg/60" : ""
              }`}
            >
              <button
                type="button"
                aria-label={`${m.riotName} 선택`}
                onClick={() => toggleSelect(m)}
              >
                <CheckBox checked={checked} />
              </button>
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={`truncate text-sm font-medium ${
                    left ? "text-surface-muted" : "text-surface-heading"
                  }`}
                >
                  {m.riotName}
                </span>
                <span className="shrink-0 text-[13px] text-surface-muted">
                  {withHash(m.riotNameTag)}
                </span>
                {left && (
                  <span className="hidden shrink-0 rounded-full bg-redText/10 px-2 py-0.5 text-[11px] font-semibold text-redText sm:inline">
                    비활성
                  </span>
                )}
              </div>
              <div className="whitespace-nowrap text-center text-xs tabular-nums text-surface-subtle sm:text-[13px]">
                {formatTimeAgo(m.updateDate)}
              </div>
              <div className="flex justify-center">
                <button
                  type="button"
                  disabled={isPending}
                  aria-busy={isPending}
                  onClick={() => applyStatus([m], left ? "1" : "2")}
                  className={`inline-flex h-8 min-w-[64px] items-center justify-center whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold transition-colors disabled:opacity-50 sm:px-3.5 ${
                    left
                      ? "border-surface-chipBorder text-blueText hover:border-surface-hoverBorder hover:bg-surface-hoverBg"
                      : "border-redLighten text-redText hover:bg-redText/10"
                  }`}
                >
                  {isPending && <ButtonSpinner />}
                  {!isPending && (left ? "활성화" : "비활성화")}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    );
  };

  const tabClass = (activeTab: boolean) =>
    `inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-[13px] transition-colors ${
      activeTab
        ? "border-surface-accent bg-surface-accentBg font-semibold text-surface-heading"
        : "border-surface-chipBorder text-surface-subtle hover:border-surface-hoverBorder"
    }`;

  const countClass = (activeTab: boolean) =>
    `tabular-nums ${activeTab ? "text-surface-accentText" : "text-surface-muted"}`;

  return (
    <>
      <ClanErrorBanner message={errorMsg} />

      <ClanCard className="overflow-hidden">
        <div className="flex flex-col gap-3 px-6 pb-4 pt-5 sm:flex-row sm:items-center">
          <div role="tablist" aria-label="클랜원 구분" className="flex shrink-0 gap-1.5">
            <button
              type="button"
              role="tab"
              aria-selected={!isLeftTab}
              className={tabClass(!isLeftTab)}
              onClick={() => changeTab("active")}
            >
              활성 클랜원 <span className={countClass(!isLeftTab)}>{activeCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isLeftTab}
              className={tabClass(isLeftTab)}
              onClick={() => changeTab("left")}
            >
              비활성 클랜원 <span className={countClass(isLeftTab)}>{leftCount}</span>
            </button>
          </div>
          <ClanSearchField
            value={searchInput}
            onChange={setSearchInput}
            placeholder="닉네임 검색"
            className="w-full sm:ml-auto sm:w-[240px]"
          />
        </div>

        {selectedMembers.length > 0 && (
          <div className="mx-6 mb-4 flex items-center gap-3 rounded-xl border border-surface-accent/50 bg-surface-accentBg px-4 py-2.5">
            <span className="text-[13px] text-surface-heading">
              <b className="font-semibold text-surface-accentText">{selectedMembers.length}</b>명
              선택됨
            </span>
            <button
              type="button"
              onClick={() => setSelected({})}
              className="text-xs text-surface-muted hover:text-surface-heading"
            >
              선택 해제
            </button>
            <button
              type="button"
              disabled={isBulkPending}
              aria-busy={isBulkPending}
              onClick={() => applyStatus(selectedMembers, isLeftTab ? "1" : "2")}
              className={`ml-auto inline-flex h-8 items-center gap-2 rounded-lg px-4 text-[13px] font-semibold transition-colors disabled:opacity-50 ${
                isLeftTab
                  ? "bg-surface-accent text-white hover:bg-surface-accentHover"
                  : "border border-redLighten bg-redText/10 text-redText hover:bg-redText/[0.18]"
              }`}
            >
              {isBulkPending && <ButtonSpinner />}
              {isLeftTab ? "선택 활성화" : "선택 비활성화"}
            </button>
          </div>
        )}

        <div
          className={`${ROW_GRID} h-10 border-y border-surface-rowLine bg-surface-tableHead text-xs text-surface-muted`}
        >
          <button type="button" aria-label="전체 선택" onClick={toggleAll}>
            <CheckBox checked={allChecked} />
          </button>
          <span className="whitespace-nowrap">클랜원</span>
          <button
            type="button"
            onClick={toggleSort}
            aria-label={`상태 변경일 정렬: ${SORT_LABEL[sort]}`}
            className={`flex select-none items-center justify-center gap-1 whitespace-nowrap ${
              sort === "none" ? "text-surface-muted" : "text-blueText"
            }`}
          >
            <span className="hidden sm:inline">상태</span> 변경일 <SortIcon dir={sort} />
          </button>
          <span className="text-center">관리</span>
        </div>

        {renderRows()}

        <div className="flex justify-end border-t border-surface-rowLine px-6 py-3.5">
          <ClanPagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      </ClanCard>
      <Toast toast={toast} />
    </>
  );
};

const ClanMemberStatusPage: NextPageWithLayout = () => <MemberStatusContent />;

ClanMemberStatusPage.getLayout = (page) => (
  <ClanManageLayout
    title="클랜원 상태 관리"
    description="비활성화하면 해당 클랜원은 전적 검색·유저 분석에서 노출되지 않습니다. 언제든 다시 활성화할 수 있습니다."
  >
    {page}
  </ClanManageLayout>
);

export default ClanMemberStatusPage;
