"use client";

import LoadErrorCard from "@/components/ui/LoadErrorCard";
import TextCard from "@/components/ui/TextCard";
import RecruitDetailView from "@/features/recruit/RecruitDetailView";
import RecruitLoadError from "@/features/recruit/RecruitLoadError";
import RecruitGate, { RecruitSkeleton } from "@/features/recruit/RecruitGate";
import useRecruitDetail from "@/hooks/recruit/useRecruitDetail";
import useRecruitRoute from "@/hooks/recruit/useRecruitRoute";

const RecruitDetailPage = () => {
  const { guildId, recruitId, isInvalidId } = useRecruitRoute();
  const { data: detail, isError, isSuccess, error, refetch } = useRecruitDetail(guildId, recruitId);

  const renderBody = () => {
    if (detail) return <RecruitDetailView key={detail.id} guildId={guildId} detail={detail} />;
    if (isInvalidId) return <TextCard text="잘못된 모집 주소입니다" />;
    if (isError) return <RecruitLoadError error={error} onRetry={refetch} />;
    if (isSuccess) return <LoadErrorCard message="모집을 불러오지 못했습니다." onRetry={refetch} />;
    return <RecruitSkeleton />;
  };

  return (
    <>
      <title>{`${detail?.title ?? "게임모집"} - GMOK`}</title>
      <main className="site-container mb-12 mt-7">
        <RecruitGate>{renderBody()}</RecruitGate>
      </main>
    </>
  );
};

export default RecruitDetailPage;
