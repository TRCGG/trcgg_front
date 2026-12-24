import type { NextPage } from "next";
import Head from "next/head";
import NoIndex from "@/components/layout/NoIndex";
import CompetitionCreatePage from "@/features/competition/CompetitionCreatePage";

const CompetitionCreateRoute: NextPage = () => (
  <>
    <NoIndex />
    <Head>
      <title>대회 생성 - GMOK</title>
    </Head>
    <CompetitionCreatePage />
  </>
);

export default CompetitionCreateRoute;
