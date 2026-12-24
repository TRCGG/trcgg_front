import { NextPageWithLayout } from "@/data/types/next";
import ClanManageLayout from "@/features/clanManage/ClanManageLayout";
import ClanUploadPage from "@/features/clanManage/ClanUploadPage";

const ClanUploadRoute: NextPageWithLayout = () => <ClanUploadPage />;

ClanUploadRoute.getLayout = (page) => (
  <ClanManageLayout
    title="업로드 권한 관리"
    description="Discord 멤버에게 업로더 권한을 부여·회수합니다. 업로더 권한이 있으면 리플레이 업로드와 삭제가 가능합니다."
  >
    {page}
  </ClanManageLayout>
);

export default ClanUploadRoute;
