import type { NextPage } from "next";
import Head from "next/head";
import NoIndex from "@/components/layout/NoIndex";
import NewRecruitPage from "@/features/recruit/NewRecruitPage";

const NewRecruitRoute: NextPage = () => (
  <>
    <NoIndex />
    <Head>
      <title>모집 만들기 - GMOK</title>
    </Head>
    <NewRecruitPage />
  </>
);

export default NewRecruitRoute;
