import PostDetailPage from "@/features/board/PostDetailPage";

export const generateStaticParams = () => [{ postId: "_" }];

const PostDetailRoute = () => <PostDetailPage />;

export default PostDetailRoute;
