import SummonerRecordPage from "@/features/summonerRecord/SummonerRecordPage";

export const generateStaticParams = () => [{ riotName: "_", riotTag: "_" }];

const SummonerRecordRoute = () => <SummonerRecordPage />;

export default SummonerRecordRoute;
