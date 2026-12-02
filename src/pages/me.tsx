import Head from "next/head";
import { useMemo } from "react";
import NoIndex from "@/components/layout/NoIndex";
import SummonerPageHeader from "@/components/layout/SummonerPageHeader";
import usePageHeader from "@/hooks/common/usePageHeader";
import useToastMessage from "@/hooks/common/useToastMessage";
import useMyProfile from "@/hooks/me/useMyProfile";
import usePositionEditor from "@/hooks/me/usePositionEditor";
import MyProfileHeader from "@/features/mypage/MyProfileHeader";
import PositionCard from "@/features/mypage/PositionCard";
import SubAccountCard from "@/features/mypage/SubAccountCard";
import MyPageSkeleton from "@/features/mypage/MyPageSkeleton";
import MyPageLoginPrompt from "@/features/mypage/MyPageLoginPrompt";

const MyPage = () => {
  const { headerProps, isLoggedIn, isAuthPending, username, avatar, guildId } = usePageHeader();
  const { data: profile, isPending, isError } = useMyProfile(isLoggedIn);
  const toast = useToastMessage();
  const riotLink = profile?.riotLink ?? null;
  const editor = usePositionEditor(riotLink, toast.show);

  const guildSubAccounts = useMemo(() => {
    if (!profile || !guildId) return [];
    const decodedGuildId = atob(guildId);
    return profile.subAccounts.filter((account) => account.guildId === decodedGuildId);
  }, [profile, guildId]);

  const content = (() => {
    if (isAuthPending) return <MyPageSkeleton />;
    if (!isLoggedIn) return <MyPageLoginPrompt />;
    if (isError) {
      return (
        <p role="alert" className="py-16 text-center text-sm text-mypage-muted">
          내 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
        </p>
      );
    }
    if (isPending) return <MyPageSkeleton />;
    return (
      <>
        <MyProfileHeader
          username={username ?? ""}
          avatar={avatar}
          joinDate={profile.joinDate}
          riotLink={riotLink}
          notify={toast.show}
        />
        <div
          className={`grid gap-4 md:grid-cols-2 ${editor.isEditing ? "items-start" : "items-stretch"}`}
        >
          <PositionCard saved={riotLink} editor={editor} />
          <SubAccountCard subAccounts={guildSubAccounts} isLinked={!!riotLink} />
        </div>
      </>
    );
  })();

  return (
    <div className="mx-auto w-full pb-16 md:max-w-[1080px]">
      <Head>
        <title>마이페이지 - GMOK</title>
      </Head>
      <NoIndex />
      <SummonerPageHeader {...headerProps} />
      <main className="w-full px-0.5">
        <h1 className="mt-10 pb-[22px] text-[26px] font-bold tracking-[-0.4px] text-mypage-heading">
          마이페이지
        </h1>
        {content}
      </main>
      {toast.message && (
        <div
          role="status"
          className="fixed bottom-7 left-1/2 z-[110] max-w-[calc(100%-32px)] -translate-x-1/2 rounded-full border border-mypage-chipBorder bg-mypage-chip px-[18px] py-2.5 text-[13.5px] text-mypage-heading shadow-[0_16px_32px_theme(colors.black/0.4)]"
        >
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default MyPage;
