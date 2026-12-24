import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import NewRecruitPage from "@/features/recruit/NewRecruitPage";

export const metadata: Metadata = {
  title: "모집 만들기 - GMOK",
  ...NO_INDEX,
};

const NewRecruitRoute = () => <NewRecruitPage />;

export default NewRecruitRoute;
