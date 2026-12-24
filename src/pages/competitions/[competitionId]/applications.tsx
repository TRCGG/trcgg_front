import type { NextPage } from "next";
import Head from "next/head";
import NoIndex from "@/components/layout/NoIndex";
import ApplicationApprovalPage from "@/features/competition/ApplicationApprovalPage";

const ApplicationApprovalRoute: NextPage = () => (
  <>
    <NoIndex />
    <Head>
      <title>참가 신청 승인 - GMOK</title>
    </Head>
    <ApplicationApprovalPage />
  </>
);

export default ApplicationApprovalRoute;
