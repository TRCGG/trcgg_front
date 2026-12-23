import type { NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import NoIndex from "@/components/layout/NoIndex";
import RecruitBoard from "@/features/recruit/RecruitBoard";
import RecruitGate from "@/features/recruit/RecruitGate";
import { buttonClass, Plus } from "@/features/recruit/RecruitUi";
import usePageHeader from "@/hooks/common/usePageHeader";

const RecruitListPage: NextPage = () => {
  const { memberGuildId: guildId } = usePageHeader();

  return (
    <>
      <NoIndex />
      <Head>
        <title>게임모집 - GMOK</title>
      </Head>
      <main className="site-container mb-12 mt-7">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-[26px] font-semibold tracking-[-0.4px] text-surface-heading">
              게임모집
            </h1>
            <p className="mt-2 text-sm leading-[1.6] text-surface-muted">
              클랜원끼리 내전 · 자랭 · 칼바람 인원을 모아요.
            </p>
          </div>
          {guildId && (
            <Link href="/recruits/new">
              <a className={`${buttonClass("primary")} shrink-0`}>
                <Plus />
                모집 만들기
              </a>
            </Link>
          )}
        </div>
        <RecruitGate>
          <RecruitBoard key={guildId} guildId={guildId} />
        </RecruitGate>
      </main>
    </>
  );
};

export default RecruitListPage;
