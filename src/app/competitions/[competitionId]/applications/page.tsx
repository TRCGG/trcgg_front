import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import ApplicationApprovalPage from "@/features/competition/ApplicationApprovalPage";

export const metadata: Metadata = {
  title: "참가 신청 승인 - GMOK",
  ...NO_INDEX,
};

export const generateStaticParams = () => [{ competitionId: "_" }];

const ApplicationApprovalRoute = () => <ApplicationApprovalPage />;

export default ApplicationApprovalRoute;
