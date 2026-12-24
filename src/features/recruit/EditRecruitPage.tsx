"use client";

import LoadErrorCard from "@/components/ui/LoadErrorCard";
import TextCard from "@/components/ui/TextCard";
import RecruitLoadError from "@/features/recruit/RecruitLoadError";
import RecruitForm from "@/features/recruit/RecruitForm";
import RecruitGate, { RecruitSkeleton } from "@/features/recruit/RecruitGate";
import useRecruitDetail from "@/hooks/recruit/useRecruitDetail";
import useRecruitRoute from "@/hooks/recruit/useRecruitRoute";

const EditRecruitPage = () => {
  const { guildId, recruitId, isInvalidId } = useRecruitRoute();
  const { data: detail, isError, isSuccess, error, refetch } = useRecruitDetail(guildId, recruitId);

  const renderBody = () => {
    if (isInvalidId) return <TextCard text="잘못된 모집 주소입니다" />;
    if (!detail) {
      if (isError) return <RecruitLoadError error={error} onRetry={refetch} />;
      if (isSuccess) {
        return <LoadErrorCard message="모집을 불러오지 못했습니다." onRetry={refetch} />;
      }
      return <RecruitSkeleton />;
    }
    if (!detail.me.canEdit) return <TextCard text="주최자와 운영진만 수정할 수 있습니다" />;
    if (detail.isClosed) return <TextCard text="종료된 모집은 수정할 수 없습니다" />;
    return <RecruitForm key={detail.id} guildId={guildId} original={detail} />;
  };

  return (
    <main className="site-container mb-12 mt-7">
      <h1 className="text-[26px] font-semibold tracking-[-0.4px] text-surface-heading">
        모집 수정
      </h1>
      <RecruitGate>{renderBody()}</RecruitGate>
    </main>
  );
};

export default EditRecruitPage;
