import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import RecruitDetailPage from "@/features/recruit/RecruitDetailPage";

export const metadata: Metadata = {
  ...NO_INDEX,
};

export const generateStaticParams = () => [{ recruitId: "_" }];

const RecruitDetailRoute = () => <RecruitDetailPage />;

export default RecruitDetailRoute;
