import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import SummonerSearchPage from "@/features/summonerRecord/SummonerSearchPage";

export const metadata: Metadata = {
  ...NO_INDEX,
};

export const generateStaticParams = () => [{ riotName: "_" }];

const SummonerSearchRoute = () => <SummonerSearchPage />;

export default SummonerSearchRoute;
