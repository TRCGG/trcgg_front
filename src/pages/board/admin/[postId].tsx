import { NextPageWithLayout } from "@/data/types/next";
import { getBoardLayout } from "@/features/board/BoardLayout";
import EditPostPage from "@/features/board/EditPostPage";

const EditPostRoute: NextPageWithLayout = () => <EditPostPage />;

EditPostRoute.getLayout = getBoardLayout;

export default EditPostRoute;
