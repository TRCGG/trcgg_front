import type { NextPage } from "next";
import Head from "next/head";
import NoIndex from "@/components/layout/NoIndex";
import RecruitListPage from "@/features/recruit/RecruitListPage";

const RecruitListRoute: NextPage = () => (
  <>
    <NoIndex />
    <Head>
      <title>게임모집 - GMOK</title>
    </Head>
    <RecruitListPage />
  </>
);

export default RecruitListRoute;
