import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import RecruitListPage from "@/features/recruit/RecruitListPage";

export const metadata: Metadata = {
  title: "게임모집 - GMOK",
  ...NO_INDEX,
};

const RecruitListRoute = () => <RecruitListPage />;

export default RecruitListRoute;
