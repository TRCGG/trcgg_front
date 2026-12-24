import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import NewPostPage from "@/features/board/NewPostPage";

export const metadata: Metadata = {
  ...NO_INDEX,
};

const NewPostRoute = () => <NewPostPage />;

export default NewPostRoute;
