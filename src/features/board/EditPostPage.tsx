"use client";

import Link from "next/link";
import LoadError from "@/components/ui/LoadError";
import { PostEditorSkeleton } from "@/features/board/BoardSkeletons";
import usePathParams from "@/hooks/navigation/usePathParams";
import useAdminPostDetail from "@/hooks/post/useAdminPostDetail";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import AdminGate from "@/features/board/AdminGate";
import PostEditor from "@/features/board/PostEditor";
import { parsePostId } from "@/features/board/postMeta";

const EditPost = () => {
  const { isReady, params } = usePathParams("/board/admin/[postId]");
  const { isSiteAdmin } = useGuildManagement();
  const postId = parsePostId(params.postId);
  const { post, isNotFound, isLoadingError, isLoading, refetch } = useAdminPostDetail(
    postId,
    isSiteAdmin
  );

  if (!isReady || isLoading) return <PostEditorSkeleton />;

  if (!post) {
    return (
      <div className="mx-auto max-w-[900px] border-t border-surface-chipBorder py-20 text-center text-sm text-board-meta">
        {isLoadingError && !isNotFound ? (
          <LoadError message="글을 불러오지 못했습니다." onRetry={refetch} />
        ) : (
          <p className="mb-4">존재하지 않거나 삭제된 글입니다.</p>
        )}
        <Link
          href="/board/admin"
          className="text-landing-bodySecondary underline underline-offset-[3px]"
        >
          관리 목록으로
        </Link>
      </div>
    );
  }

  return (
    <PostEditor key={post.id} post={post} listHref={`/board/admin?category=${post.category}`} />
  );
};

const EditPostPage = () => (
  <AdminGate loading={<PostEditorSkeleton />}>
    <title>글 수정 - GMOK 게시판</title>
    <EditPost />
  </AdminGate>
);

export default EditPostPage;
