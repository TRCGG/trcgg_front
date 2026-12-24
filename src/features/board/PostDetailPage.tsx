"use client";

import Link from "next/link";
import LoadError from "@/components/ui/LoadError";
import { PostDetailSkeleton } from "@/features/board/BoardSkeletons";
import { POST_CATEGORY_LABEL } from "@/data/types/post";
import usePathParams from "@/hooks/navigation/usePathParams";
import usePostDetail from "@/hooks/post/usePostDetail";
import PostBlocks from "@/features/board/PostBlocks";
import { formatPostDate, parsePostId } from "@/features/board/postMeta";
import { BTN_NEUTRAL } from "@/features/board/buttonClass";

const PostDetailPage = () => {
  const { isReady, params } = usePathParams("/board/[postId]");
  const postId = parsePostId(params.postId);
  const { post, isNotFound, isLoadingError, isLoading, refetch } = usePostDetail(postId);

  const renderBody = () => {
    if (!isReady || isLoading) return <PostDetailSkeleton />;
    if (isNotFound || postId === null) {
      return (
        <div className="border-t border-surface-chipBorder py-20 text-center">
          <p className="mb-1.5 text-base font-bold text-board-subheading">
            존재하지 않거나 비공개된 글입니다.
          </p>
          <p className="text-sm text-board-meta">삭제되었거나 공개가 중단된 글일 수 있습니다.</p>
        </div>
      );
    }
    if (isLoadingError || !post) {
      return (
        <div className="border-t border-surface-chipBorder py-8">
          <LoadError message="글을 불러오지 못했습니다." onRetry={refetch} />
        </div>
      );
    }

    const published = formatPostDate(post.publishDate);
    const updated = formatPostDate(post.updateDate);

    return (
      <article>
        <div className="mb-2 text-[13px] text-landing-caption">
          {POST_CATEGORY_LABEL[post.category]}
        </div>
        <h1 className="mb-3 text-[22px] font-bold leading-[1.4] tracking-[-0.4px] text-landing-heading sm:text-[26px]">
          {post.title}
        </h1>
        <div className="mb-7 border-b border-board-divider pb-[18px] text-[13px] tabular-nums text-board-meta">
          작성 {published}
          {updated !== published && <> · 수정 {updated}</>}
        </div>
        <div className="min-h-[200px]">
          <PostBlocks content={post.content} variant="detail" />
        </div>
      </article>
    );
  };

  const showsPost = isReady && !isLoading && !isNotFound && !isLoadingError && !!post;
  const listHref = post ? `/board?category=${post.category}` : "/board";

  return (
    <div className="mx-auto max-w-[800px]">
      <title>{showsPost ? `${post.title} - GMOK 게시판` : "게시판 - GMOK"}</title>
      <Link
        href={listHref}
        className="mb-5 inline-flex items-center gap-1.5 text-[13px] text-board-meta hover:text-primary1"
      >
        <span aria-hidden="true">←</span>목록으로
      </Link>
      {renderBody()}
      <div className="mt-6 flex justify-end border-t border-board-divider pt-5">
        <Link href={listHref} className={`${BTN_NEUTRAL} px-5 py-[9px]`}>
          목록
        </Link>
      </div>
    </div>
  );
};

export default PostDetailPage;
