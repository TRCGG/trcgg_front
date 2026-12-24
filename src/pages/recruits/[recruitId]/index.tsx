import type { NextPage } from "next";
import NoIndex from "@/components/layout/NoIndex";
import RecruitDetailPage from "@/features/recruit/RecruitDetailPage";

const RecruitDetailRoute: NextPage = () => (
  <>
    <NoIndex />
    <RecruitDetailPage />
  </>
);

export default RecruitDetailRoute;
