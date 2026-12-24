import type { NextPage } from "next";
import NoIndex from "@/components/layout/NoIndex";
import CompetitionBoardPage from "@/features/competition/CompetitionBoardPage";

const CompetitionBoardRoute: NextPage = () => (
  <>
    <NoIndex />
    <CompetitionBoardPage />
  </>
);

export default CompetitionBoardRoute;
