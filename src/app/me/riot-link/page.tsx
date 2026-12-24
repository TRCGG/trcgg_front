import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import RiotLinkPage from "@/features/mypage/riotLink/RiotLinkPage";

export const metadata: Metadata = {
  title: "라이엇 계정 연동 - GMOK",
  ...NO_INDEX,
};

const RiotLinkRoute = () => <RiotLinkPage />;

export default RiotLinkRoute;
