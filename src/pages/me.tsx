import type { NextPage } from "next";
import Head from "next/head";
import NoIndex from "@/components/layout/NoIndex";
import MyPage from "@/features/mypage/MyPage";

const MyPageRoute: NextPage = () => (
  <>
    <NoIndex />
    <Head>
      <title>마이페이지 - GMOK</title>
    </Head>
    <MyPage />
  </>
);

export default MyPageRoute;
