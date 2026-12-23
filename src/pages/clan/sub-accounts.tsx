import React, { useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getGuildMembers,
  getSubAccounts,
  linkSubAccount,
  removeSubAccount,
} from "@/services/guildMember";
import { GuildMemberRow, SubAccountLink } from "@/data/types/guildMember";
import useClickOutside from "@/hooks/common/useClickOutside";
import useDebouncedRiotNameTag from "@/hooks/searchUserList/useDebouncedRiotNameTag";
import useUserSearchQuery from "@/hooks/searchUserList/useUserSearchQuery";
import LoadError from "@/components/ui/LoadError";
import ClanManageLayout from "@/features/clanManage/ClanManageLayout";
import { useGuildContext } from "@/hooks/auth/GuildContext";
import { withHash, parseRiotId } from "@/features/clanManage/riot";
import { NextPageWithLayout } from "@/data/types/next";
import { toApiError } from "@/services/apiError";
import { STALE_TIME } from "@/constants/staleTime";
import SkeletonBar from "@/components/ui/SkeletonBar";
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

const mainKey = (riotName: string, riotNameTag: string) => `${riotName}#${riotNameTag}`;

type MainSegment = "all" | "withAlts";
const SEGMENTS: { key: MainSegment; label: string }[] = [
  { key: "all", label: "전체" },
  { key: "withAlts", label: "부계정 보유" },
];

/**
 * 부계정 연결 실패 문구. 백엔드 detail이 영문이라 그대로 노출하지 않는다.
 * account-in-competition은 메시지 끝에 대회명 목록이 붙어 오므로 살려서 보여준다.
 */
const linkErrorMessage = (error: unknown): string => {
  const res = toApiError(error);
  if (res.errorType === "account-in-competition") {
    const names = res.message.split("cancel it first:")[1]?.trim();
    return names
      ? `진행 중인 대회에 신청·편성이 남아 있어 연결할 수 없습니다 (${names}). 해당 대회의 신청을 먼저 취소해주세요.`
      : "진행 중인 대회에 신청·편성이 남아 있어 연결할 수 없습니다. 해당 대회의 신청을 먼저 취소해주세요.";
  }
  return res.message || "부계정 연결에 실패했습니다. 잠시 후 다시 시도해주세요.";
};

const DetailSkeleton = () => (
  <div aria-busy="true" aria-label="부계정 불러오는 중">
    <SkeletonBar className="h-6 w-40" />
    <div className="mt-6 border-t border-surface-rowLine pt-5">
      <SkeletonBar className="h-4 w-20" />
      <SkeletonBar className="mt-3 h-11 w-full rounded-lg" />
    </div>
    <div className="mt-6 space-y-5 border-t border-surface-rowLine pt-5">
      <SkeletonBar className="h-4 w-24" />
      <SkeletonBar className="h-4 w-48" />
      <SkeletonBar className="h-4 w-40" />
    </div>
  </div>
);

const SubAccountContent = () => {
  const { guildId } = useGuildContext();
  const queryClient = useQueryClient();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [mainSearch, setMainSearch] = useState("");
  const [segment, setSegment] = useState<MainSegment>("all");
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [removingKey, setRemovingKey] = useState<string | null>(null);
  const toast = useToastMessage();

  // 부계정 입력창 검색 미리보기 (헤더 검색과 동일한 길드 멤버 검색 재사용)
  const draftRef = useRef<HTMLDivElement>(null);
  const [draftFocused, setDraftFocused] = useState(false);
  useClickOutside(draftRef, () => setDraftFocused(false));
  const { debouncedTerm, isTyping } = useDebouncedRiotNameTag(draft);
  const { users: previewResults } = useUserSearchQuery(
    isTyping ? { riotName: "", riotNameTag: "" } : debouncedTerm,
    guildId
  );

  const membersQuery = useQuery<GuildMemberRow[]>({
    queryKey: ["clanMembers", guildId, "active"],
    queryFn: () => getGuildMembers(guildId, { status: "1", limit: 1000 }),
    enabled: !!guildId,
    staleTime: STALE_TIME.SECONDS_30,
  });
  const subAccountsQuery = useQuery<SubAccountLink[]>({
    queryKey: ["subAccounts", guildId],
    queryFn: () => getSubAccounts(guildId),
    enabled: !!guildId,
    staleTime: STALE_TIME.SECONDS_30,
  });

  const mains = useMemo(() => membersQuery.data ?? [], [membersQuery.data]);
  const links = useMemo(() => subAccountsQuery.data ?? [], [subAccountsQuery.data]);

  // 본계정 key → 부계정 목록
  const altsByMain = useMemo(() => {
    const map: Record<string, SubAccountLink[]> = {};
    links.forEach((l) => {
      if (!l.mainRiotName || !l.mainRiotNameTag) return;
      const k = mainKey(l.mainRiotName, l.mainRiotNameTag);
      (map[k] = map[k] || []).push(l);
    });
    return map;
  }, [links]);

  const withAltsCount = useMemo(
    () =>
      mains.filter((m) => (altsByMain[mainKey(m.riotName, m.riotNameTag)] ?? []).length > 0).length,
    [mains, altsByMain]
  );

  const filteredMains = useMemo(() => {
    const term = mainSearch.trim().toLowerCase();
    if (term) {
      return mains.filter((m) => {
        if (m.riotName.toLowerCase().includes(term)) return true;
        const alts = altsByMain[mainKey(m.riotName, m.riotNameTag)] ?? [];
        return alts.some((a) => a.subRiotName.toLowerCase().includes(term));
      });
    }
    if (segment === "withAlts") {
      return mains.filter((m) => (altsByMain[mainKey(m.riotName, m.riotNameTag)] ?? []).length > 0);
    }
    return mains;
  }, [mains, mainSearch, segment, altsByMain]);

  // 부계정 보유 탭에서 마지막 부계정을 해지하면 목록이 줄어 현재 페이지가 비므로 범위 안으로 당긴다.
  const totalPages = Math.max(1, Math.ceil(filteredMains.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;

  const changeSegment = (next: MainSegment) => {
    setSegment(next);
    setMainSearch("");
    setPage(1);
  };

  const selKey =
    selectedKey ?? (mains[0] ? mainKey(mains[0].riotName, mains[0].riotNameTag) : null);
  const selected = mains.find((m) => mainKey(m.riotName, m.riotNameTag) === selKey) ?? null;
  const selectedAlts = selKey ? (altsByMain[selKey] ?? []) : [];

  const refetchAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["subAccounts", guildId] }),
      queryClient.invalidateQueries({ queryKey: ["clanMembers", guildId] }),
    ]);
  };

  const link = async (sub: { name: string; tag: string }, main: { name: string; tag: string }) => {
    await linkSubAccount(guildId, {
      subRiotName: sub.name,
      subRiotTag: sub.tag,
      mainRiotName: main.name,
      mainRiotTag: main.tag,
    });
    await refetchAll();
  };

  const handleAdd = async () => {
    if (isAdding || !selected) return;
    const { name, tag } = parseRiotId(draft);
    if (!name || !tag) {
      setErrorMsg("부계정 라이엇 ID를 '닉네임#태그' 형식으로 입력하세요. (예: 부계정닉#KR2)");
      return;
    }
    setIsAdding(true);
    setErrorMsg(null);
    try {
      await link({ name, tag }, { name: selected.riotName, tag: selected.riotNameTag });
      setDraft("");
      toast.show(`${name}#${tag}을(를) 부계정으로 연결했습니다.`);
    } catch (err) {
      setErrorMsg(linkErrorMessage(err));
    }
    setIsAdding(false);
  };

  const undoRemove = async (alt: SubAccountLink) => {
    if (!alt.mainRiotName || !alt.mainRiotNameTag) return;
    setErrorMsg(null);
    try {
      await link(
        { name: alt.subRiotName, tag: alt.subRiotNameTag },
        { name: alt.mainRiotName, tag: alt.mainRiotNameTag }
      );
      toast.show("되돌렸습니다.");
    } catch (err) {
      setErrorMsg(linkErrorMessage(err));
    }
  };

  const handleRemove = async (alt: SubAccountLink) => {
    if (removingKey) return;
    setRemovingKey(mainKey(alt.subRiotName, alt.subRiotNameTag));
    setErrorMsg(null);
    try {
      await removeSubAccount(guildId, {
        riotName: alt.subRiotName,
        riotNameTag: alt.subRiotNameTag,
      });
      await refetchAll();
      toast.show(`${alt.subRiotName}#${alt.subRiotNameTag} 연결을 해지했습니다.`, {
        action: {
          label: "되돌리기",
          onClick: () => undoRemove(alt),
        },
      });
    } catch (err) {
      setErrorMsg(
        toApiError(err).message || "부계정 연결 해제에 실패했습니다. 잠시 후 다시 시도해주세요."
      );
    }
    setRemovingKey(null);
  };

  const renderMainList = () => {
    if (membersQuery.isLoading) {
      return <ClanListSkeleton rows={8} rowClass="h-[52px]" label="본계정 불러오는 중" />;
    }
    if (membersQuery.isLoadingError) {
      return <LoadError message="본계정을 불러오지 못했습니다." onRetry={membersQuery.refetch} />;
    }
    if (filteredMains.length === 0) {
      const term = mainSearch.trim();
      return (
        <ClanEmpty>
          {term ? `'${term}'에 해당하는 계정이 없습니다.` : "본계정이 없습니다."}
        </ClanEmpty>
      );
    }
    // 데스크톱은 전체 목록을 스크롤로 보여주고, 페이지는 모바일에서만 CSS로 나눈다.
    return filteredMains.map((m, i) => {
      const k = mainKey(m.riotName, m.riotNameTag);
      const inPage = i >= pageStart && i < pageStart + PAGE_SIZE;
      const active = k === selKey;
      const count = (altsByMain[k] ?? []).length;
      return (
        <button
          type="button"
          key={k}
          aria-pressed={active}
          onClick={() => setSelectedKey(k)}
          className={`${inPage ? "flex" : "hidden md:flex"} h-[52px] w-full items-center gap-2.5 border-t border-surface-rowLine px-5 text-left transition-colors first:border-t-0 ${
            active ? "bg-surface-accentBg" : "hover:bg-surface-hoverBg"
          }`}
        >
          <span className="min-w-0 flex-1 truncate">
            <span
              className={`text-sm ${active ? "font-medium text-surface-heading" : "text-primary1"}`}
            >
              {m.riotName}
            </span>
            <span className="ml-1 text-xs text-surface-muted">{withHash(m.riotNameTag)}</span>
          </span>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
              count > 0 ? "bg-blueText/10 text-blueText" : "text-surface-muted"
            }`}
          >
            부계정 {count}
          </span>
        </button>
      );
    });
  };

  const renderDetail = () => {
    if (membersQuery.isLoading || subAccountsQuery.isLoading) return <DetailSkeleton />;
    // 본계정 목록이 실패했으면 왼쪽 목록이 이미 알리고 있다.
    if (membersQuery.isLoadingError) return null;
    if (subAccountsQuery.isLoadingError) {
      return (
        <LoadError message="부계정을 불러오지 못했습니다." onRetry={subAccountsQuery.refetch} />
      );
    }
    if (!selected) return <ClanEmpty>왼쪽에서 본계정을 선택하세요.</ClanEmpty>;
    return (
      <>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xl font-semibold text-surface-heading">{selected.riotName}</span>
          <span className="text-sm text-surface-muted">{withHash(selected.riotNameTag)}</span>
          <span className="rounded-full border border-surface-accent bg-surface-accentBg px-2 py-0.5 text-[11px] font-semibold text-surface-accentText">
            본계정
          </span>
        </div>

        <section aria-labelledby="sub-add" className="mt-6 border-t border-surface-rowLine pt-5">
          <h3 id="sub-add" className="mb-3 text-sm font-semibold text-surface-heading">
            부계정 추가
          </h3>
          <div className="flex gap-2">
            <div ref={draftRef} className="relative flex-1">
              <label
                htmlFor="sub-account-draft"
                className="flex h-11 items-center gap-2 rounded-lg border border-surface-chipBorder bg-surface-field px-3.5 focus-within:border-surface-hoverBorder"
              >
                <svg
                  aria-hidden="true"
                  className="h-[15px] w-[15px] shrink-0 text-surface-muted"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
                <span className="sr-only">부계정 라이엇 ID</span>
                <input
                  id="sub-account-draft"
                  value={draft}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    setDraftFocused(true);
                  }}
                  onFocusCapture={() => setDraftFocused(true)}
                  onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  placeholder="부계정 라이엇 ID 입력 (예: 부계정닉#KR2)"
                  className="min-w-0 flex-1 border-none bg-transparent text-base text-surface-heading outline-none md:text-sm placeholder:text-surface-muted"
                />
              </label>

              {draftFocused && draft.trim().length >= 2 && previewResults.length > 0 && (
                <div className="absolute z-20 mt-1.5 max-h-[240px] w-full overflow-y-auto rounded-xl border border-surface-chipBorder bg-surface-chip shadow-[0_16px_32px_theme(colors.black/0.4)]">
                  {previewResults.map((p) => (
                    <button
                      type="button"
                      key={p.playerCode}
                      onClick={() => {
                        setDraft(`${p.riotName}#${p.riotNameTag}`);
                        setDraftFocused(false);
                      }}
                      className="flex w-full items-center gap-2 border-t border-surface-rowLine px-3.5 py-2.5 text-left first:border-t-0 hover:bg-surface-hoverBg"
                    >
                      <span className="truncate text-sm text-surface-heading">{p.riotName}</span>
                      <span className="text-xs text-surface-muted">{withHash(p.riotNameTag)}</span>
                      {p.isMain && (
                        <span className="ml-auto shrink-0 rounded-full bg-blueText/10 px-1.5 py-0.5 text-[10px] text-blueText">
                          본계정
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              disabled={isAdding}
              aria-busy={isAdding}
              onClick={handleAdd}
              className="flex h-11 shrink-0 items-center gap-1.5 rounded-lg bg-surface-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-surface-accentHover disabled:opacity-50"
            >
              {isAdding ? (
                <ButtonSpinner />
              ) : (
                <svg
                  aria-hidden="true"
                  className="h-[15px] w-[15px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.6}
                  strokeLinecap="round"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              )}
              연결
            </button>
          </div>
          <p className="mt-2 text-xs leading-[1.6] text-surface-muted">
            본계정과 동일인이 사용하는 계정만 연결하세요. 연결 시 부계정 전적이 본계정에 합산됩니다.
          </p>
        </section>

        <section aria-labelledby="sub-linked" className="mt-6 border-t border-surface-rowLine pt-5">
          <h3 id="sub-linked" className="mb-3 text-sm font-semibold text-surface-heading">
            연결된 부계정{" "}
            <span className="ml-0.5 font-normal tabular-nums text-surface-muted">
              {selectedAlts.length}
            </span>
          </h3>
          {selectedAlts.length > 0 ? (
            <ul>
              {selectedAlts.map((alt, index) => (
                <li
                  key={`${alt.subRiotName}#${alt.subRiotNameTag}`}
                  className="flex h-[52px] items-center gap-3 border-t border-surface-rowLine first:border-t-0"
                >
                  <span aria-hidden="true" className="w-[22px] text-[13px] text-surface-muted">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    <span className="text-sm font-medium text-surface-heading">
                      {alt.subRiotName}
                    </span>
                    <span className="ml-1 text-[13px] text-surface-muted">
                      {withHash(alt.subRiotNameTag)}
                    </span>
                  </span>
                  <button
                    type="button"
                    disabled={!!removingKey}
                    aria-busy={removingKey === mainKey(alt.subRiotName, alt.subRiotNameTag)}
                    onClick={() => handleRemove(alt)}
                    className="inline-flex h-8 min-w-[72px] shrink-0 items-center justify-center rounded-lg border border-redLighten px-3 text-xs font-semibold text-redText transition-colors hover:bg-redText/10 disabled:opacity-50"
                  >
                    {removingKey === mainKey(alt.subRiotName, alt.subRiotNameTag) ? (
                      <ButtonSpinner />
                    ) : (
                      "연결 해지"
                    )}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl border border-dashed border-surface-chipBorder px-6 py-7 text-center">
              <p className="text-[13px] text-surface-subtle">아직 연결된 부계정이 없습니다.</p>
              <p className="mt-1 text-xs text-surface-muted">
                위 입력창에 라이엇 ID를 넣어 부계정을 연결하세요.
              </p>
            </div>
          )}
        </section>
      </>
    );
  };

  return (
    <>
      <ClanErrorBanner message={errorMsg} />

      <div className="flex flex-col items-stretch gap-4 md:flex-row">
        <ClanCard className="flex w-full shrink-0 flex-col overflow-hidden md:w-[320px]">
          <div className="flex items-center justify-between px-5 pb-3 pt-5">
            <h2 className="text-[15px] font-semibold text-surface-heading">본계정</h2>
            <span className="text-xs tabular-nums text-surface-muted">{mains.length}명</span>
          </div>
          <div className="flex gap-1.5 px-5 pb-3">
            {SEGMENTS.map((seg) => {
              const active = segment === seg.key;
              const count = seg.key === "all" ? mains.length : withAltsCount;
              return (
                <button
                  key={seg.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => changeSegment(seg.key)}
                  className={`inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full border px-3 text-xs transition-colors ${
                    active
                      ? "border-surface-accent bg-surface-accentBg font-semibold text-surface-heading"
                      : "border-surface-chipBorder text-surface-subtle hover:border-surface-hoverBorder"
                  }`}
                >
                  {seg.label}
                  <span
                    className={`tabular-nums ${
                      active ? "text-surface-accentText" : "text-surface-muted"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="px-5 pb-4">
            <ClanSearchField
              value={mainSearch}
              onChange={(value) => {
                setMainSearch(value);
                setPage(1);
              }}
              placeholder="본계정 닉네임 검색"
            />
          </div>
          <div className="flex-1 overflow-y-auto border-t border-surface-rowLine md:max-h-[520px]">
            {renderMainList()}
          </div>
          <div className="flex justify-end border-t border-surface-rowLine px-5 py-3 md:hidden">
            <ClanPagination page={currentPage} totalPages={totalPages} onChange={setPage} />
          </div>
        </ClanCard>

        <ClanCard className="min-w-0 flex-1 px-6 py-6">{renderDetail()}</ClanCard>
      </div>
      <Toast toast={toast} />
    </>
  );
};

const ClanSubAccountsPage: NextPageWithLayout = () => <SubAccountContent />;

ClanSubAccountsPage.getLayout = (page) => (
  <ClanManageLayout
    title="부계정 연결 관리"
    description="클랜원의 본계정에 부계정을 연결합니다. 연결된 부계정의 전적은 본계정 전적에 함께 반영됩니다."
  >
    {page}
  </ClanManageLayout>
);

export default ClanSubAccountsPage;
