import Head from "next/head";
import useQueryParams from "@/hooks/navigation/useQueryParams";
import { PostEditorSkeleton } from "@/features/board/BoardSkeletons";
import { isPostCategory } from "@/data/types/post";
import AdminGate from "@/features/board/AdminGate";
import PostEditor from "@/features/board/PostEditor";

const NewPostPage = () => {
  const { isReady, params } = useQueryParams();
  const category = params.get("category");
  const fromCategory = isPostCategory(category) ? category : null;

  return (
    <AdminGate loading={<PostEditorSkeleton />}>
      <Head>
        <title>글쓰기 - GMOK 게시판</title>
      </Head>
      {isReady ? (
        <PostEditor
          initialCategory={fromCategory ?? "devlog"}
          listHref={fromCategory ? `/board/admin?category=${fromCategory}` : "/board/admin"}
        />
      ) : (
        <PostEditorSkeleton />
      )}
    </AdminGate>
  );
};

export default NewPostPage;
