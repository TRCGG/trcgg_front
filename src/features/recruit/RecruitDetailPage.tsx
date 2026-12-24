import Head from "next/head";
import TextCard from "@/components/ui/TextCard";
import RecruitDetailView from "@/features/recruit/RecruitDetailView";
import { recruitErrorMessage } from "@/features/recruit/recruitErrors";
import RecruitGate, { RecruitSkeleton } from "@/features/recruit/RecruitGate";
import useRecruitDetail from "@/hooks/recruit/useRecruitDetail";
import useRecruitRoute from "@/hooks/recruit/useRecruitRoute";

const RecruitDetailPage = () => {
  const { guildId, recruitId, isInvalidId } = useRecruitRoute();
  const { data: detail, isError, error } = useRecruitDetail(guildId, recruitId);

  const renderBody = () => {
    if (detail) return <RecruitDetailView key={detail.id} guildId={guildId} detail={detail} />;
    if (isInvalidId) return <TextCard text="잘못된 모집 주소입니다" />;
    if (isError) return <TextCard text={recruitErrorMessage(error)} />;
    return <RecruitSkeleton />;
  };

  return (
    <>
      <Head>
        <title>{`${detail?.title ?? "게임모집"} - GMOK`}</title>
      </Head>
      <main className="site-container mb-12 mt-7">
        <RecruitGate>{renderBody()}</RecruitGate>
      </main>
    </>
  );
};

export default RecruitDetailPage;
