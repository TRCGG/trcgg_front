import type { NextPage } from "next";
import Head from "next/head";
import NoIndex from "@/components/layout/NoIndex";
import CompetitionApplyPage from "@/features/competition/CompetitionApplyPage";

const CompetitionApplyRoute: NextPage = () => (
  <>
    <NoIndex />
    <Head>
      <title>참가 신청 - GMOK</title>
    </Head>
    <CompetitionApplyPage />
  </>
);

export default CompetitionApplyRoute;
