import Head from "next/head";
import { NextPageWithLayout } from "@/data/types/next";
import { getBoardLayout } from "@/features/board/BoardLayout";
import BoardPage from "@/features/board/BoardPage";

const BoardRoute: NextPageWithLayout = () => (
  <>
    <Head>
      <title>게시판 - GMOK</title>
      <meta name="description" content="GMOK 게시판. 개발 일지, FAQ, 사용방법, 공지." />
    </Head>
    <BoardPage />
  </>
);

BoardRoute.getLayout = getBoardLayout;

export default BoardRoute;
