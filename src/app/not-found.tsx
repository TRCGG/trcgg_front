import type { Metadata } from "next";
import NotFoundPage from "@/features/notFound/NotFoundPage";

export const metadata: Metadata = { title: "페이지를 찾을 수 없습니다 - GMOK" };

const NotFoundRoute = () => <NotFoundPage />;

export default NotFoundRoute;
