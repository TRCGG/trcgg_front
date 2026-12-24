import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import MyPage from "@/features/mypage/MyPage";

export const metadata: Metadata = {
  title: "마이페이지 - GMOK",
  ...NO_INDEX,
};

const MyPageRoute = () => <MyPage />;

export default MyPageRoute;
