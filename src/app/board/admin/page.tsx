import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import AdminPostListPage from "@/features/board/AdminPostListPage";

export const metadata: Metadata = {
  ...NO_INDEX,
};

const AdminPostListRoute = () => <AdminPostListPage />;

export default AdminPostListRoute;
