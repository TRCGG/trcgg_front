import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import CompetitionCreatePage from "@/features/competition/CompetitionCreatePage";

export const metadata: Metadata = {
  title: "대회 생성 - GMOK",
  ...NO_INDEX,
};

const CompetitionCreateRoute = () => <CompetitionCreatePage />;

export default CompetitionCreateRoute;
