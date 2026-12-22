import Head from "next/head";
import { useMemo } from "react";
import NoIndex from "@/components/layout/NoIndex";
import Toast from "@/components/ui/Toast";
import usePageHeader from "@/hooks/common/usePageHeader";
import useToastMessage from "@/hooks/common/useToastMessage";
import useMyProfile from "@/hooks/me/useMyProfile";
import usePositionEditor from "@/hooks/me/usePositionEditor";
import useLinkedCoachMark from "@/hooks/me/useLinkedCoachMark";
import MyProfileHeader from "@/features/mypage/MyProfileHeader";
import PositionCard from "@/features/mypage/PositionCard";
import SubAccountCard from "@/features/mypage/SubAccountCard";
import MyPageSkeleton from "@/features/mypage/MyPageSkeleton";
import MyPageLoginPrompt from "@/features/mypage/MyPageLoginPrompt";

const MyPage = () => {
  const { isLoggedIn, isAuthPending, username, avatar, guildId } = usePageHeader();
  const { data: profile, isPending, isError } = useMyProfile(isLoggedIn);
  const toast = useToastMessage();
  const riotLink = profile?.riotLink ?? null;
  const editor = usePositionEditor(riotLink, toast.show);
  const coachMark = useLinkedCoachMark(riotLink);

  const guildSubAccounts = useMemo(() => {
    if (!profile || !guildId) return [];
    const decodedGuildId = atob(guildId);
    return profile.subAccounts.filter((account) => account.guildId === decodedGuildId);
  }, [profile, guildId]);

  const content = (() => {
    if (isAuthPending) return <MyPageSkeleton />;
    if (!isLoggedIn) return <MyPageLoginPrompt />;
    if (isError && !profile) {
      return (
        <p role="alert" className="py-16 text-center text-sm text-surface-muted">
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
          isCoachMarkOpen={coachMark.isOpen}
          onCloseCoachMark={coachMark.close}
        />
        <div
          className={`grid gap-4 md:grid-cols-2 ${editor.isEditing ? "items-start" : "items-stretch"}`}
        >
          <PositionCard saved={riotLink} editor={editor} />
          <SubAccountCard subAccounts={guildSubAccounts} riotLink={riotLink} />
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
      <main className="w-full px-0.5">
        <h1 className="mt-10 pb-[22px] text-[26px] font-semibold tracking-[-0.4px] text-surface-heading">
          마이페이지
        </h1>
        {content}
      </main>
      <Toast toast={toast} />
    </div>
  );
};

export default MyPage;
