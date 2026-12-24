import { NextPageWithLayout } from "@/data/types/next";
import { getBoardLayout } from "@/features/board/BoardLayout";
import PostDetailPage from "@/features/board/PostDetailPage";

const PostDetailRoute: NextPageWithLayout = () => <PostDetailPage />;

PostDetailRoute.getLayout = getBoardLayout;

export default PostDetailRoute;
