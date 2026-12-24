import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import CompetitionListPage from "@/features/competition/CompetitionListPage";

export const metadata: Metadata = {
  title: "대회 - GMOK",
  ...NO_INDEX,
};

const CompetitionListRoute = () => <CompetitionListPage />;

export default CompetitionListRoute;
