import type { NextPage } from "next";
import Head from "next/head";
import NoIndex from "@/components/layout/NoIndex";
import EditRecruitPage from "@/features/recruit/EditRecruitPage";

const EditRecruitRoute: NextPage = () => (
  <>
    <NoIndex />
    <Head>
      <title>모집 수정 - GMOK</title>
    </Head>
    <EditRecruitPage />
  </>
);

export default EditRecruitRoute;
