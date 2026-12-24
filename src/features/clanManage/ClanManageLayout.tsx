import { ReactNode } from "react";
import Head from "next/head";
import NoIndex from "@/components/layout/NoIndex";
import SkeletonBar from "@/components/ui/SkeletonBar";
import useRoutePath from "@/hooks/navigation/useRoutePath";
import usePageHeader from "@/hooks/common/usePageHeader";
import { canManageGuild, getRoleMeta } from "@/data/types/guildMember";
import { startDiscordLoginFrom } from "@/utils/discordLogin";
import { currentPath } from "@/utils/urlPath";
import ClanSidebar from "./ClanSidebar";
import ClanMobileMenu from "./ClanMobileMenu";
import { CARD_CLASS, ClanListSkeleton } from "./ClanUi";

interface Props {
  title: string;
  description: string;
  children: ReactNode;
}

const GateCard = ({ message, action }: { message: string; action?: ReactNode }) => (
  <div className={`${CARD_CLASS} px-6 py-14 text-center`}>
    <p className="text-[15px] text-surface-subtle">{message}</p>
    {action}
  </div>
);

const LayoutSkeleton = () => (
  <div aria-busy="true" aria-label="클랜 관리 불러오는 중" className="flex items-start gap-6">
    <div className={`${CARD_CLASS} hidden w-[232px] shrink-0 space-y-4 p-5 md:block`}>
      <SkeletonBar className="h-5 w-24" />
      <SkeletonBar className="h-4 w-full" />
      <SkeletonBar className="h-4 w-full" />
      <SkeletonBar className="h-4 w-3/4" />
    </div>
    <div className="min-w-0 flex-1">
      <SkeletonBar className="h-8 w-44" />
      <SkeletonBar className="mt-3 h-4 w-full max-w-[520px]" />
      <div className={`${CARD_CLASS} mt-6`}>
        <ClanListSkeleton label="목록 불러오는 중" />
      </div>
    </div>
  </div>
);

const ClanManageLayout = ({ title, description, children }: Props) => {
  const routePath = useRoutePath();
  const { isLoggedIn, isAuthPending, hasOwnGuild, currentRole, isLoadingGuilds } = usePageHeader();
  const canManage = canManageGuild(currentRole);

  const renderBody = () => {
    if (isAuthPending) return <LayoutSkeleton />;
    if (!isLoggedIn) {
      return (
        <GateCard
          message="로그인 후 이용해 주세요."
          action={
            <button
              type="button"
              onClick={() => startDiscordLoginFrom(currentPath())}
              className="mt-5 h-10 rounded-lg bg-landing-discord px-5 text-sm font-semibold text-white transition-colors hover:bg-landing-discordHover"
            >
              디스코드로 로그인
            </button>
          }
        />
      );
    }
    if (isLoadingGuilds) return <LayoutSkeleton />;
    if (!hasOwnGuild) return <GateCard message="소속된 클랜이 없습니다." />;
    if (!canManage) return <GateCard message="클랜 매니저 이상만 이용할 수 있습니다." />;

    return (
      <div className="flex items-start gap-6">
        <ClanSidebar activePath={routePath} roleLabel={getRoleMeta(currentRole ?? "").label} />
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <ClanMobileMenu activePath={routePath} />
          <div className="pb-2">
            <h1 className="text-[26px] font-semibold tracking-[-0.4px] text-surface-heading">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-[1.6] text-surface-muted">{description}</p>
          </div>
          {children}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto w-full pb-16 md:max-w-[1080px]">
      <NoIndex />
      <Head>
        <title>{`${title} - GMOK`}</title>
      </Head>
      <div className="mt-10 px-4 md:px-0.5">{renderBody()}</div>
    </div>
  );
};

export default ClanManageLayout;
