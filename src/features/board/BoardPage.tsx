"use client";

import Link from "next/link";
import LoadError from "@/components/ui/LoadError";
import { PostListSkeleton } from "@/features/board/BoardSkeletons";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import useQueryParams from "@/hooks/navigation/useQueryParams";
import useShallowRouter from "@/hooks/navigation/useShallowRouter";
import buildQuery from "@/utils/buildQuery";
import usePostList from "@/hooks/post/usePostList";
import { BTN_NEUTRAL, BTN_PRIMARY } from "@/features/board/buttonClass";
import BoardPager from "@/features/board/BoardPager";
import CategoryTabs from "@/features/board/CategoryTabs";
import FaqAccordion from "@/features/board/FaqAccordion";
import PostListPlain from "@/features/board/PostListPlain";
import { BOARD_PAGE_SIZE, BoardTab, parseBoardTab, parsePage } from "@/features/board/postMeta";

const BoardPage = () => {
  const { push } = useShallowRouter();
  const { isReady, params } = useQueryParams();
  const tab = parseBoardTab(params.get("category"));
  const page = parsePage(params.get("page"));
  const { isSiteAdmin } = useGuildManagement();

  const { posts, totalCount, totalPages, isLoading, isPlaceholderData, isLoadingError, refetch } =
    usePostList(
      { category: tab === "all" ? undefined : tab, page, limit: BOARD_PAGE_SIZE },
      // 쿼리스트링을 읽기 전에 1페이지·전체로 한 번 더 요청하지 않도록 기다린다.
      isReady
    );

  const go = (nextTab: BoardTab, nextPage: number) => {
    const query = buildQuery({
      category: nextTab === "all" ? undefined : nextTab,
      page: nextPage > 1 ? nextPage : undefined,
    });
    push(`/board${query}`);
  };

  const renderList = () => {
    if (!isReady || isLoading || isPlaceholderData) return <PostListSkeleton />;
    if (isLoadingError) {
      return (
        <div className="border-t border-surface-chipBorder">
          <LoadError message="글을 불러오지 못했습니다." onRetry={refetch} />
        </div>
      );
    }
    // FAQ 탭은 목록에 본문이 실려 오므로 상세로 넘기지 않고 펼쳐 보여 준다.
    return tab === "faq" ? (
      <FaqAccordion key={page} posts={posts} />
    ) : (
      <PostListPlain posts={posts} />
    );
  };

  return (
    <div className="mx-auto max-w-[960px]">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-[22px] font-bold tracking-[-0.4px] text-board-heading sm:text-[26px]">
          게시판
        </h1>
        {isSiteAdmin && (
          <div className="flex items-center gap-2">
            <Link
              href={tab === "all" ? "/board/admin/new" : `/board/admin/new?category=${tab}`}
              className={`${BTN_PRIMARY} px-[18px] py-[9px]`}
            >
              글쓰기
            </Link>
            <Link href="/board/admin" className={`${BTN_NEUTRAL} px-[18px] py-[9px]`}>
              관리
            </Link>
          </div>
        )}
      </div>

      <CategoryTabs active={tab} onSelect={(next) => go(next, 1)} />

      <div className="flex items-center justify-between px-0.5 pb-2.5 pt-3.5 text-[13px] text-board-meta">
        <span>
          총 <b className="font-bold text-landing-body">{totalCount}</b>건
        </span>
        {totalPages > 0 && (
          <span>
            {Math.min(page, totalPages)} / {totalPages} 페이지
          </span>
        )}
      </div>

      {renderList()}

      <BoardPager page={page} totalPages={totalPages} onChange={(next) => go(tab, next)} />
    </div>
  );
};

export default BoardPage;
