import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import CompetitionApplyPage from "@/features/competition/CompetitionApplyPage";

export const metadata: Metadata = {
  title: "참가 신청 - GMOK",
  ...NO_INDEX,
};

export const generateStaticParams = () => [{ competitionId: "_" }];

const CompetitionApplyRoute = () => <CompetitionApplyPage />;

export default CompetitionApplyRoute;
