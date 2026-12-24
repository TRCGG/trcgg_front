import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import CompetitionBoardPage from "@/features/competition/CompetitionBoardPage";

export const metadata: Metadata = {
  ...NO_INDEX,
};

export const generateStaticParams = () => [{ competitionId: "_" }];

const CompetitionBoardRoute = () => <CompetitionBoardPage />;

export default CompetitionBoardRoute;
