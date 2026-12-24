import type { NextPage } from "next";
import Head from "next/head";
import NoIndex from "@/components/layout/NoIndex";
import TournamentCodesPage from "@/features/tournament/TournamentCodesPage";

const TournamentCodesRoute: NextPage = () => (
  <>
    <NoIndex />
    <Head>
      <title>토너먼트 코드 - GMOK</title>
    </Head>
    <TournamentCodesPage />
  </>
);

export default TournamentCodesRoute;
