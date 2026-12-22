import { ReactNode } from "react";
import NoIndex from "@/components/layout/NoIndex";
import useGuildManagement from "@/hooks/auth/useGuildManagement";

const Notice = ({ text }: { text: string }) => (
  <div className="mx-auto max-w-[960px] border-b border-t border-b-board-rowLine border-t-surface-chipBorder py-20 text-center text-sm text-board-meta">
    {text}
  </div>
);

/** 화면만 가린다. 실제 권한 검사는 백엔드(/api/admin/posts, adminNormal 이상)가 한다. */
interface Props {
  children: ReactNode;
  /** 권한 확인 중에 보일 화면. 페이지 모양에 맞춘 스켈레톤을 넘긴다. */
  loading: ReactNode;
}

const AdminGate = ({ children, loading }: Props) => {
  const { isLoggedIn, isSiteAdmin, isLoadingGuilds } = useGuildManagement();

  const body = (() => {
    if (isLoadingGuilds) return loading;
    if (isSiteAdmin) return children;
    if (!isLoggedIn) return <Notice text="로그인 후 이용해 주세요." />;
    return <Notice text="게시판 관리 권한이 없습니다." />;
  })();

  return (
    <>
      <NoIndex />
      {body}
    </>
  );
};

export default AdminGate;
