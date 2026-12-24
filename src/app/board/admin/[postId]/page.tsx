import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import EditPostPage from "@/features/board/EditPostPage";

export const metadata: Metadata = {
  ...NO_INDEX,
};

export const generateStaticParams = () => [{ postId: "_" }];

const EditPostRoute = () => <EditPostPage />;

export default EditPostRoute;
