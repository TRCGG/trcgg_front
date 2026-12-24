import { ReactNode } from "react";
import SkeletonBar from "@/components/ui/SkeletonBar";
import AuthCheckError from "@/components/ui/AuthCheckError";
import LoginRequired from "@/components/ui/LoginRequired";
import TextCard from "@/components/ui/TextCard";
import usePageHeader from "@/hooks/common/usePageHeader";
import { CARD_CLASS } from "./RecruitUi";

export const RecruitSkeleton = () => (
  <div aria-busy="true" aria-label="불러오는 중" className="mt-6 flex flex-col gap-3">
    {["a", "b", "c", "d"].map((key) => (
      <div key={key} className={`${CARD_CLASS} px-5 py-4`}>
        <SkeletonBar className="h-5 w-48 max-w-full" />
        <SkeletonBar className="mt-2.5 h-4 w-72 max-w-full" />
      </div>
    ))}
  </div>
);

/** 게임모집은 그 클랜 멤버만 쓸 수 있다(백엔드 guild-member-required). */
const RecruitGate = ({ children }: { children: ReactNode }) => {
  const { isLoggedIn, isAuthPending, isAuthError, isLoadingGuilds, hasOwnGuild, isMember } =
    usePageHeader();
  if (isAuthPending) return <RecruitSkeleton />;
  if (isAuthError) return <AuthCheckError className="mt-14" />;
  if (!isLoggedIn) return <LoginRequired text="로그인 후 이용해 주세요" />;
  if (isLoadingGuilds) return <RecruitSkeleton />;
  if (!hasOwnGuild) return <TextCard text="소속된 클랜이 없습니다" />;
  if (!isMember) return <TextCard text="소속된 클랜에서만 이용할 수 있습니다" />;
  // eslint-disable-next-line react/jsx-no-useless-fragment
  return <>{children}</>;
};

export default RecruitGate;
