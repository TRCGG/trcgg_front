import { NextPageWithLayout } from "@/data/types/next";
import { getBoardLayout } from "@/features/board/BoardLayout";
import AdminPostListPage from "@/features/board/AdminPostListPage";

const AdminPostListRoute: NextPageWithLayout = () => <AdminPostListPage />;

AdminPostListRoute.getLayout = getBoardLayout;

export default AdminPostListRoute;
