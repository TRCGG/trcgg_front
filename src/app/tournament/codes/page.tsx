import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import TournamentCodesPage from "@/features/tournament/TournamentCodesPage";

export const metadata: Metadata = {
  title: "토너먼트 코드 - GMOK",
  ...NO_INDEX,
};

const TournamentCodesRoute = () => <TournamentCodesPage />;

export default TournamentCodesRoute;
