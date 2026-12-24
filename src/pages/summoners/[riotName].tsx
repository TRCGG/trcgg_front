import type { NextPage } from "next";
import NoIndex from "@/components/layout/NoIndex";
import SummonerSearchPage from "@/features/summonerRecord/SummonerSearchPage";

const SummonerSearchRoute: NextPage = () => (
  <>
    <NoIndex />
    <SummonerSearchPage />
  </>
);

export default SummonerSearchRoute;
