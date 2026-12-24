import type { NextPage } from "next";
import Head from "next/head";
import HomePage from "@/features/home/HomePage";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://gmok.kr";

const HomeRoute: NextPage = () => (
  <>
    <Head>
      <title>GMOK - 롤 내전 전적·통계</title>
      <link rel="canonical" href={`${SITE_URL}/`} />
    </Head>
    <HomePage />
  </>
);

export default HomeRoute;
