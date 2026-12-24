import Head from "next/head";
import Link from "next/link";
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
  const { post, isNotFound, isError, isLoading } = useAdminPostDetail(postId, isSiteAdmin);

  if (!isReady || isLoading) return <PostEditorSkeleton />;

  if (!post) {
    return (
      <div className="mx-auto max-w-[900px] border-t border-surface-chipBorder py-20 text-center text-sm text-board-meta">
        <p className="mb-4">
          {isNotFound || postId === null || !isError
            ? "존재하지 않거나 삭제된 글입니다."
            : "글을 불러오지 못했습니다."}
        </p>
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
    <Head>
      <title>글 수정 - GMOK 게시판</title>
    </Head>
    <EditPost />
  </AdminGate>
);

export default EditPostPage;
