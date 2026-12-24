import { NextPageWithLayout } from "@/data/types/next";
import { getBoardLayout } from "@/features/board/BoardLayout";
import NewPostPage from "@/features/board/NewPostPage";

const NewPostRoute: NextPageWithLayout = () => <NewPostPage />;

NewPostRoute.getLayout = getBoardLayout;

export default NewPostRoute;
