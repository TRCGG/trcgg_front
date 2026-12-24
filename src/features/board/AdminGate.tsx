import { ReactNode } from "react";
import AuthCheckError from "@/components/ui/AuthCheckError";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import { startDiscordLoginFrom } from "@/utils/discordLogin";
import { currentPath } from "@/utils/urlPath";

const Notice = ({ text, children }: { text: string; children?: ReactNode }) => (
  <div className="mx-auto max-w-[960px] border-b border-t border-b-board-rowLine border-t-surface-chipBorder py-20 text-center text-sm text-board-meta">
    <p>{text}</p>
    {children}
  </div>
);

/** 화면만 가린다. 실제 권한 검사는 백엔드(/api/admin/posts, adminNormal 이상)가 한다. */
interface Props {
  children: ReactNode;
  /** 권한 확인 중에 보일 화면. 페이지 모양에 맞춘 스켈레톤을 넘긴다. */
  loading: ReactNode;
}

const AdminGate = ({ children, loading }: Props) => {
  const { isLoggedIn, isAuthPending, isAuthError, isSiteAdmin, isLoadingGuilds } =
    useGuildManagement();

  const body = (() => {
    if (isLoadingGuilds || isAuthPending) return loading;
    if (isSiteAdmin) return children;
    if (isAuthError) return <AuthCheckError className="mx-auto max-w-[960px]" />;
    if (!isLoggedIn) {
      return (
        <Notice text="로그인 후 이용해 주세요.">
          <button
            type="button"
            onClick={() => startDiscordLoginFrom(currentPath())}
            className="mx-auto mt-5 block h-10 rounded-lg bg-landing-discord px-5 text-sm font-semibold text-white transition-colors hover:bg-landing-discordHover"
          >
            디스코드로 로그인
          </button>
        </Notice>
      );
    }
    return <Notice text="게시판 관리 권한이 없습니다." />;
  })();

  return body;
};

export default AdminGate;
