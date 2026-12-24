import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import EditRecruitPage from "@/features/recruit/EditRecruitPage";

export const metadata: Metadata = {
  title: "모집 수정 - GMOK",
  ...NO_INDEX,
};

export const generateStaticParams = () => [{ recruitId: "_" }];

const EditRecruitRoute = () => <EditRecruitPage />;

export default EditRecruitRoute;
