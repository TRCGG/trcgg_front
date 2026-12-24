import type { NextPage } from "next";
import Head from "next/head";
import NoIndex from "@/components/layout/NoIndex";
import RiotLinkPage from "@/features/mypage/riotLink/RiotLinkPage";

const RiotLinkRoute: NextPage = () => (
  <>
    <NoIndex />
    <Head>
      <title>라이엇 계정 연동 - GMOK</title>
    </Head>
    <RiotLinkPage />
  </>
);

export default RiotLinkRoute;
