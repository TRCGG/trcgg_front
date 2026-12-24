import type { NextPage } from "next";
import Head from "next/head";
import NoIndex from "@/components/layout/NoIndex";
import RosterPage from "@/features/competition/RosterPage";

const RosterRoute: NextPage = () => (
  <>
    <NoIndex />
    <Head>
      <title>로스터 편성 - GMOK</title>
    </Head>
    <RosterPage />
  </>
);

export default RosterRoute;
