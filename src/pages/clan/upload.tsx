import React, { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import {
  getGuildDiscordMembers,
  getGuildById,
  updateMemberRole,
  setAllowAllUploads,
} from "@/services/guildMember";
import {
  AssignableRole,
  DiscordMemberRoleItem,
  GuildDetail,
  ROLE_HIERARCHY,
  Role,
  getRoleMeta,
  hasMinRole,
} from "@/data/types/guildMember";
import LoadError from "@/components/ui/LoadError";
import ClanManageLayout from "@/features/clanManage/ClanManageLayout";
import { useGuildContext } from "@/hooks/auth/GuildContext";
import { NextPageWithLayout } from "@/data/types/next";
import Avatar from "@/components/ui/Avatar";
import { toApiError } from "@/services/apiError";
import { STALE_TIME } from "@/constants/staleTime";
import SkeletonBar from "@/components/ui/SkeletonBar";
import {
  ClanCard,
  ClanEmpty,
  ClanErrorBanner,
  ClanListSkeleton,
  ClanPagination,
  ClanSearchField,
} from "@/features/clanManage/ClanUi";

const PAGE_SIZE = 10;
const FETCH_LIMIT = 1000;
// 헤더와 행이 같은 열 폭을 써야 해서 한곳에 둔다
const ROW_GRID =
  "grid grid-cols-[1fr_72px_96px] sm:grid-cols-[1fr_90px_168px] items-center gap-2 px-4 sm:px-6";

const roleErrorMessage = (status: number): string => {
  if (status === 403) return "이 멤버의 권한은 변경할 수 없습니다 (매니저 이상).";
  if (status === 404) return "웹 로그인 이력이 없는 멤버입니다. 먼저 웹 로그인하도록 안내하세요.";
  if (status === 409) return "알 수 없는 역할이라 변경할 수 없습니다.";
  return "권한 변경에 실패했습니다. 잠시 후 다시 시도해주세요.";
};

const UploadPermissionContent = () => {
  const { guildId } = useGuildContext();
  const queryClient = useQueryClient();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // 전체 멤버를 한 번에 불러오고(정렬·페이지네이션은 프론트에서 처리), role 변경 시 재조회하지 않는다.
  const membersQuery = useQuery<DiscordMemberRoleItem[]>({
    queryKey: ["guildMembers", guildId],
    queryFn: () => getGuildDiscordMembers(guildId, { limit: FETCH_LIMIT }),
    enabled: !!guildId,
    staleTime: STALE_TIME.SECONDS_30,
  });

  const guildQuery = useQuery<GuildDetail>({
    queryKey: ["guild", guildId],
    queryFn: () => getGuildById(guildId),
    enabled: !!guildId,
    staleTime: STALE_TIME.SECONDS_30,
  });

  const allowAll = guildQuery.data?.allowAllUploads ?? null;

  const rawMembers = useMemo(() => membersQuery.data ?? [], [membersQuery.data]);

  // 멤버 데이터의 주인은 쿼리 캐시고, 여기서는 표시 순서만 관리
  // 멤버 구성(추가·삭제·길드 변경)이 바뀔 때만 매니저 > 업로더 > 일반 순으로 정렬한다.
  // role만 바뀐 경우엔 재정렬하지 않아 화면상 순서를 유지한다(새로고침 시 재정렬).
  const [order, setOrder] = useState<string[]>([]);
  // 멤버 배열 직렬화
  // 멤버 순서에 무관히 라인업이 같으면 항상 똑같은 순서로 정렬
  const memberSetKey = useMemo(
    () =>
      rawMembers
        .map((m) => m.memberId)
        .sort()
        .join(","),
    [rawMembers]
  );

  // 멤버 라인업이 바뀌면 역할순 재정렬
  useEffect(() => {
    const rank = (r: string) => ROLE_HIERARCHY[r as Role] ?? -1;
    // 표시 이름은 중복될 수 있다. 같을 때 memberId로 순서를 고정하지 않으면 서버 응답 순서를 따라 뒤집힌다.
    setOrder(
      [...rawMembers]
        .sort(
          (a, b) =>
            rank(b.role) - rank(a.role) ||
            a.displayName.localeCompare(b.displayName) ||
            a.memberId.localeCompare(b.memberId)
        )
        .map((m) => m.memberId)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memberSetKey]);

  const orderedMembers = useMemo(() => {
    const byId = new Map(rawMembers.map((m) => [m.memberId, m]));
    return order.map((id) => byId.get(id)).filter((m): m is DiscordMemberRoleItem => !!m);
  }, [order, rawMembers]);

  const filteredMembers = useMemo(
    () =>
      search
        ? orderedMembers.filter((m) => m.displayName.toLowerCase().includes(search.toLowerCase()))
        : orderedMembers,
    [orderedMembers, search]
  );
  const totalCount = orderedMembers.length;
  const totalPages = Math.max(1, Math.ceil(filteredMembers.length / PAGE_SIZE));
  const pagedMembers = useMemo(
    () => filteredMembers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filteredMembers, page]
  );

  const roleMutation = useMutation({
    mutationFn: ({ memberId, role }: { memberId: string; role: AssignableRole }) =>
      updateMemberRole(guildId, memberId, role),
    onSuccess: ({ memberId, role }) => {
      setErrorMsg(null);
      queryClient.setQueryData<DiscordMemberRoleItem[]>(["guildMembers", guildId], (prev) =>
        prev?.map((m) => (m.memberId === memberId ? { ...m, role } : m))
      );
    },
    onError: (err) => setErrorMsg(roleErrorMessage(toApiError(err).status)),
  });

  const allowAllMutation = useMutation({
    mutationFn: (next: boolean) => setAllowAllUploads(guildId, next),
    onSuccess: (guild) => {
      setErrorMsg(null);
      queryClient.setQueryData<GuildDetail>(["guild", guildId], guild);
    },
    onError: () => setErrorMsg("전체 업로드 설정 변경에 실패했습니다."),
  });

  const handleToggleUploader = (member: DiscordMemberRoleItem) => {
    if (roleMutation.isPending) return;
    const next: AssignableRole = member.role === "userUploader" ? "userNormal" : "userUploader";
    roleMutation.mutate({ memberId: member.memberId, role: next });
  };

  const handleToggleAll = () => {
    if (allowAll === null || allowAllMutation.isPending) return;
    allowAllMutation.mutate(!allowAll);
  };

  const renderAllowAll = () => {
    if (allowAll !== null) {
      return (
        <ToggleSwitch
          checked={allowAll}
          onChange={handleToggleAll}
          disabled={allowAllMutation.isPending}
          ariaLabel="전체 업로드 허용"
        />
      );
    }
    if (guildQuery.isLoadingError) {
      return (
        <button
          type="button"
          onClick={() => guildQuery.refetch()}
          className="shrink-0 text-[13px] text-redText underline underline-offset-2"
        >
          설정을 불러오지 못했습니다. 다시 시도
        </button>
      );
    }
    return <SkeletonBar className="h-6 w-[42px] shrink-0 rounded-full" />;
  };

  const renderTableBody = () => {
    if (membersQuery.isLoading) {
      return <ClanListSkeleton rows={PAGE_SIZE} withAvatar label="멤버 불러오는 중" />;
    }
    if (membersQuery.isLoadingError) {
      return <LoadError message="멤버를 불러오지 못했습니다." onRetry={membersQuery.refetch} />;
    }
    if (filteredMembers.length === 0) {
      return (
        <ClanEmpty>
          {search ? `'${search}'에 해당하는 멤버가 없습니다.` : "표시할 멤버가 없습니다."}
        </ClanEmpty>
      );
    }
    return (
      <ul>
        {pagedMembers.map((member) => {
          const meta = getRoleMeta(member.role);
          const locked = hasMinRole(member.role, "guildManager");
          const isUploader = member.role === "userUploader";
          const pending =
            roleMutation.isPending && roleMutation.variables?.memberId === member.memberId;
          return (
            <li
              key={member.memberId}
              className={`${ROW_GRID} h-[56px] border-t border-surface-rowLine first:border-t-0 hover:bg-surface-rowHover`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <Avatar
                  src={member.avatarUrl}
                  name={member.displayName}
                  size={32}
                  className="text-sm"
                />
                <span className="truncate text-sm font-medium text-surface-heading">
                  {member.displayName}
                </span>
              </div>
              <div className="text-center">
                <span
                  className={`rounded-full px-2.5 py-[3px] text-xs font-semibold ${meta.textClass} ${meta.bgClass}`}
                >
                  {meta.label}
                </span>
              </div>
              <div
                className={`flex justify-center transition-opacity ${allowAll ? "opacity-40" : ""}`}
              >
                {locked ? (
                  <span className="flex items-center gap-1.5 text-xs text-surface-muted">
                    <svg
                      aria-hidden="true"
                      className="h-[13px] w-[13px]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <rect x="4" y="11" width="16" height="10" rx="2" />
                      <path d="M8 11V7a4 4 0 018 0v4" />
                    </svg>
                    고정
                  </span>
                ) : (
                  <ToggleSwitch
                    checked={isUploader}
                    onChange={() => handleToggleUploader(member)}
                    disabled={pending}
                    ariaLabel={`${member.displayName} 업로더 권한`}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <>
      <ClanErrorBanner message={errorMsg} />

      <ClanCard className="flex items-center gap-4 px-6 py-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-accentBg text-blueText">
          <svg
            aria-hidden="true"
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 15v3a2 2 0 002 2h14a2 2 0 002-2v-3" />
            <path d="M7 9l5-5 5 5" />
            <path d="M12 4v12" />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-semibold text-surface-heading">전체 업로드 허용</h2>
          <p className="mt-1 text-[13px] leading-[1.6] text-surface-muted">
            {allowAll ? (
              <>
                끄면 <span className="text-neonGreen">업로더 권한</span>이 있는 멤버만 리플레이를
                업로드할 수 있습니다.
              </>
            ) : (
              <>
                켜면 역할과 관계없이 <span className="text-surface-heading">모든 멤버</span>가
                리플레이를 업로드할 수 있습니다.
              </>
            )}
          </p>
        </div>
        {renderAllowAll()}
      </ClanCard>

      <ClanCard className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 px-6 pb-4 pt-5">
          <h2 className="text-[15px] font-semibold text-surface-heading">
            멤버{" "}
            <span className="ml-0.5 font-normal tabular-nums text-surface-muted">{totalCount}</span>
          </h2>
          <ClanSearchField
            value={searchInput}
            onChange={setSearchInput}
            placeholder="멤버 이름 검색"
            className="w-full sm:ml-auto sm:w-[240px]"
          />
        </div>
        <div
          className={`${ROW_GRID} h-10 border-y border-surface-rowLine bg-surface-tableHead text-xs text-surface-muted`}
        >
          <span>멤버</span>
          <span className="text-center">역할</span>
          <span className="whitespace-nowrap text-center">
            업로더 권한
            {allowAll && (
              <span className="ml-1 hidden text-surface-accentText sm:inline">· 전체 허용 중</span>
            )}
          </span>
        </div>

        {renderTableBody()}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-rowLine px-6 py-3.5">
          <span className="text-xs text-surface-muted">
            웹 로그인 이력이 있는 멤버만 표시됩니다.
          </span>
          <ClanPagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      </ClanCard>
    </>
  );
};

const ClanUploadPage: NextPageWithLayout = () => <UploadPermissionContent />;

ClanUploadPage.getLayout = (page) => (
  <ClanManageLayout
    title="업로드 권한 관리"
    description="Discord 멤버에게 업로더 권한을 부여·회수합니다. 업로더 권한이 있으면 리플레이 업로드와 삭제가 가능합니다."
  >
    {page}
  </ClanManageLayout>
);

export default ClanUploadPage;
