import type { NextPage } from "next";
import Head from "next/head";
import NotFoundPage from "@/features/notFound/NotFoundPage";

const NotFoundRoute: NextPage = () => (
  <>
    <Head>
      <title>페이지를 찾을 수 없습니다 - GMOK</title>
    </Head>
    <NotFoundPage />
  </>
);

export default NotFoundRoute;
