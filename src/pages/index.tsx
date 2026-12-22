import { useEffect } from "react";
import type { NextPage } from "next";
import Head from "next/head";
import { useRouter } from "next/router";
import LandingPage from "@/features/landing/LandingPage";
import SearchHome from "@/features/home/SearchHome";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import { AUTH_HINT_ATTR, AUTH_HINT_KEY, RETURNING_USER_KEY } from "@/constants/authHint";
import useDemo from "@/hooks/demo/useDemo";
import { takeLoginReturnPath } from "@/utils/loginReturnPath";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://gmok.kr";

const Home: NextPage = () => {
  const router = useRouter();
  const { isLoggedIn, isAuthPending } = useGuildManagement();
  const { isDemo } = useDemo();

  useEffect(() => {
    if (isAuthPending || isDemo) return;
    try {
      if (isLoggedIn) {
        localStorage.setItem(AUTH_HINT_KEY, "1");
        localStorage.setItem(RETURNING_USER_KEY, "1");
      } else localStorage.removeItem(AUTH_HINT_KEY);
    } catch {
      // 저장소가 막힌 환경이면 소개 화면이 잠깐 비칠 뿐이다.
    }
    document.documentElement.removeAttribute(AUTH_HINT_ATTR);
  }, [isAuthPending, isLoggedIn, isDemo]);

  useEffect(() => {
    if (isAuthPending || isDemo) return;
    // 로그인을 취소하고 온 경우에도 지워야 나중에 `/`에 왔을 때 엉뚱하게 이동하지 않는다.
    const returnPath = takeLoginReturnPath();
    if (isLoggedIn && returnPath) router.replace(returnPath);
  }, [isAuthPending, isLoggedIn, isDemo, router]);

  return (
    <>
      <Head>
        <title>GMOK - 롤 내전 전적·통계</title>
        <link rel="canonical" href={`${SITE_URL}/`} />
      </Head>
      {isLoggedIn ? (
        <SearchHome />
      ) : (
        <div className="landing-gate">
          <LandingPage />
        </div>
      )}
    </>
  );
};

export default Home;
