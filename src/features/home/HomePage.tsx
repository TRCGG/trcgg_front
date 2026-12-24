"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Footer from "@/components/layout/Footer";
import SiteNav from "@/components/layout/SiteNav";
import AuthCheckError from "@/components/ui/AuthCheckError";
import LandingPage from "@/features/landing/LandingPage";
import SearchHome from "@/features/home/SearchHome";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import { AUTH_HINT_ATTR, AUTH_HINT_KEY, RETURNING_USER_KEY } from "@/constants/authHint";
import useDemo from "@/hooks/demo/useDemo";
import { takeLoginReturnPath } from "@/utils/loginReturnPath";

const HomePage = () => {
  const router = useRouter();
  const { isLoggedIn, isAuthPending, isAuthError } = useGuildManagement();
  const { isDemo } = useDemo();

  useEffect(() => {
    if (isAuthPending || isAuthError || isDemo) return;
    try {
      if (isLoggedIn) {
        localStorage.setItem(AUTH_HINT_KEY, "1");
        localStorage.setItem(RETURNING_USER_KEY, "1");
      } else localStorage.removeItem(AUTH_HINT_KEY);
    } catch {
      // 저장소가 막힌 환경이면 소개 화면이 잠깐 비칠 뿐이다.
    }
    document.documentElement.removeAttribute(AUTH_HINT_ATTR);
  }, [isAuthPending, isAuthError, isLoggedIn, isDemo]);

  useEffect(() => {
    if (isAuthPending || isAuthError || isDemo) return;
    // 로그인을 취소하고 온 경우에도 지워야 나중에 `/`에 왔을 때 엉뚱하게 이동하지 않는다.
    const returnPath = takeLoginReturnPath();
    if (isLoggedIn && returnPath) router.replace(returnPath);
  }, [isAuthPending, isAuthError, isLoggedIn, isDemo, router]);

  // 지난 방문에 로그인했던 사람에게 소개 화면을 보여 주면 로그아웃된 것으로 보인다.
  if (isAuthError && (isLoggedIn || document.documentElement.hasAttribute(AUTH_HINT_ATTR))) {
    return (
      <div className="flex min-h-screen flex-col">
        {!isLoggedIn && <SiteNav />}
        <main className="mx-auto w-full max-w-[672px] flex-1 px-4 py-14">
          <AuthCheckError />
        </main>
        <Footer />
      </div>
    );
  }

  return isLoggedIn ? (
    <SearchHome />
  ) : (
    <div className="landing-gate">
      <LandingPage />
    </div>
  );
};

export default HomePage;
