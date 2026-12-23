import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import NoIndex from "@/components/layout/NoIndex";
import SkeletonBar from "@/components/ui/SkeletonBar";
import { MyProfile } from "@/data/types/me";
import usePageHeader from "@/hooks/common/usePageHeader";
import useMyProfile from "@/hooks/me/useMyProfile";
import useRiotLinkFlow from "@/hooks/me/useRiotLinkFlow";
import pushWithViewTransition from "@/utils/viewTransition";
import { LINKED_QUERY } from "@/hooks/me/useLinkedCoachMark";
import MyPageLoginPrompt from "@/features/mypage/MyPageLoginPrompt";
import RiotLinkSteps from "@/features/mypage/riotLink/RiotLinkSteps";

const CARD = "rounded-2xl border border-surface-cardBorder bg-surface-card p-6";

// 첫 렌더의 연동 정보로 포지션 초안과 시작 단계를 잡으므로, 프로필을 받은 뒤에 마운트한다.
const RiotLinkFlowCard = ({ profile }: { profile: MyProfile }) => {
  const router = useRouter();
  const flow = useRiotLinkFlow(profile.riotLink, profile.pendingRiotLink);
  return (
    <section className={CARD}>
      <RiotLinkSteps
        flow={flow}
        onExit={() =>
          flow.step.kind === "done"
            ? pushWithViewTransition(router, `/me?${LINKED_QUERY}=1`)
            : router.push("/me")
        }
      />
    </section>
  );
};

const FlowSkeleton = () => (
  <div aria-busy="true" aria-label="불러오는 중" className={CARD}>
    <SkeletonBar className="h-4 w-64" />
    <SkeletonBar className="mt-6 h-6 w-40" />
    <SkeletonBar className="mt-3 h-4 w-full" />
    <SkeletonBar className="mt-6 h-11 w-full rounded-[10px]" />
    <div className="mt-6 flex justify-between border-t border-surface-rowLine pt-4">
      <SkeletonBar className="h-10 w-16 rounded-lg" />
      <SkeletonBar className="h-10 w-24 rounded-lg" />
    </div>
  </div>
);

const RiotLinkPage = () => {
  const { isLoggedIn, isAuthPending } = usePageHeader();
  const { data: profile, isError } = useMyProfile(isLoggedIn);

  const content = (() => {
    if (isAuthPending) return <FlowSkeleton />;
    if (!isLoggedIn) return <MyPageLoginPrompt />;
    // 인증 화면은 프로필을 주기적으로 다시 받으므로, 그중 한 번 실패했다고 진행 중인 화면을 지우지 않는다.
    if (isError && !profile) {
      return (
        <p role="alert" className="py-16 text-center text-sm text-surface-muted">
          내 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
        </p>
      );
    }
    if (!profile) return <FlowSkeleton />;
    return <RiotLinkFlowCard profile={profile} />;
  })();

  return (
    <div className="mx-auto w-full max-w-[560px] pb-16">
      <Head>
        <title>라이엇 계정 연동 - GMOK</title>
      </Head>
      <NoIndex />
      <main className="mt-10">
        <Link href="/me">
          <a className="mb-4 inline-flex items-center gap-1 rounded text-[13px] text-surface-muted transition-colors hover:text-surface-heading focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueText">
            <span aria-hidden="true">‹</span>
            마이페이지
          </a>
        </Link>
        {content}
      </main>
    </div>
  );
};

export default RiotLinkPage;
