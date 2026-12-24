import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import ReplayPage from "@/features/replay/ReplayPage";

export const metadata: Metadata = {
  ...NO_INDEX,
};

const ReplayRoute = () => <ReplayPage />;

export default ReplayRoute;
