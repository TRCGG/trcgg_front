import type { NextPage } from "next";
import Head from "next/head";
import NoIndex from "@/components/layout/NoIndex";
import RecruitForm from "@/features/recruit/RecruitForm";
import RecruitGate from "@/features/recruit/RecruitGate";
import usePageHeader from "@/hooks/common/usePageHeader";

const NewRecruitPage: NextPage = () => {
  const { memberGuildId: guildId } = usePageHeader();

  return (
    <>
      <NoIndex />
      <Head>
        <title>모집 만들기 - GMOK</title>
      </Head>
      <main className="site-container mb-12 mt-7">
        <h1 className="text-[26px] font-semibold tracking-[-0.4px] text-surface-heading">
          모집 만들기
        </h1>
        <RecruitGate>
          <RecruitForm guildId={guildId} original={null} />
        </RecruitGate>
      </main>
    </>
  );
};

export default NewRecruitPage;
