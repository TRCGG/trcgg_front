import type { Metadata } from "next";
import BoardPage from "@/features/board/BoardPage";

export const metadata: Metadata = {
  title: "게시판 - GMOK",
  description: "GMOK 게시판. 개발 일지, FAQ, 사용방법, 공지.",
};

const BoardRoute = () => <BoardPage />;

export default BoardRoute;
