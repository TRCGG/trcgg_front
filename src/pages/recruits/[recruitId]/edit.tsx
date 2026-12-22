import type { NextPage } from "next";
import Head from "next/head";
import NoIndex from "@/components/layout/NoIndex";
import TextCard from "@/components/ui/TextCard";
import { recruitErrorMessage } from "@/features/recruit/recruitErrors";
import RecruitForm from "@/features/recruit/RecruitForm";
import RecruitGate, { RecruitSkeleton } from "@/features/recruit/RecruitGate";
import useRecruitDetail from "@/hooks/recruit/useRecruitDetail";
import useRecruitRoute from "@/hooks/recruit/useRecruitRoute";

const EditRecruitPage: NextPage = () => {
  const { guildId, recruitId, isInvalidId } = useRecruitRoute();
  const { data: detail, isError, error } = useRecruitDetail(guildId, recruitId);

  const renderBody = () => {
    if (isInvalidId) return <TextCard text="잘못된 모집 주소입니다" />;
    if (!detail) {
      return isError ? <TextCard text={recruitErrorMessage(error)} /> : <RecruitSkeleton />;
    }
    if (!detail.me.canEdit) return <TextCard text="주최자와 운영진만 수정할 수 있습니다" />;
    if (detail.isClosed) return <TextCard text="종료된 모집은 수정할 수 없습니다" />;
    return <RecruitForm key={detail.id} guildId={guildId} original={detail} />;
  };

  return (
    <>
      <NoIndex />
      <Head>
        <title>규칙 수정 - GMOK</title>
      </Head>
      <main className="site-container mb-12 mt-7">
        <h1 className="text-[26px] font-semibold tracking-[-0.4px] text-surface-heading">
          규칙 수정
        </h1>
        <RecruitGate>{renderBody()}</RecruitGate>
      </main>
    </>
  );
};

export default EditRecruitPage;
