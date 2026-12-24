import type { NextPage } from "next";
import Head from "next/head";
import NoIndex from "@/components/layout/NoIndex";
import CompetitionListPage from "@/features/competition/CompetitionListPage";

const CompetitionListRoute: NextPage = () => (
  <>
    <NoIndex />
    <Head>
      <title>대회 - GMOK</title>
    </Head>
    <CompetitionListPage />
  </>
);

export default CompetitionListRoute;
