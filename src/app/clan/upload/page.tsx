import type { Metadata } from "next";
import ClanUploadPage from "@/features/clanManage/ClanUploadPage";
import ClanPageHeader from "@/features/clanManage/ClanPageHeader";

export const metadata: Metadata = {
  title: "업로드 권한 관리 - GMOK",
};

const ClanUploadRoute = () => (
  <>
    <ClanPageHeader
      title="업로드 권한 관리"
      description="Discord 멤버에게 업로더 권한을 부여·회수합니다. 업로더 권한이 있으면 리플레이 업로드와 삭제가 가능합니다."
    />
    <ClanUploadPage />
  </>
);

export default ClanUploadRoute;
