import type { NextPage } from "next";
import NoIndex from "@/components/layout/NoIndex";
import ReplayPage from "@/features/replay/ReplayPage";

const ReplayRoute: NextPage = () => (
  <>
    <NoIndex />
    <ReplayPage />
  </>
);

export default ReplayRoute;
