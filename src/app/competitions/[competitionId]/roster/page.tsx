import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import RosterPage from "@/features/competition/RosterPage";

export const metadata: Metadata = {
  title: "로스터 편성 - GMOK",
  ...NO_INDEX,
};

export const generateStaticParams = () => [{ competitionId: "_" }];

const RosterRoute = () => <RosterPage />;

export default RosterRoute;
