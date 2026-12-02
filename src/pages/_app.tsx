import type { AppProps } from "next/app";
import { QueryClientProvider } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { useRouter } from "next/router";
import useSpriteLoader from "@/hooks/common/useSpriteLoader";
import Footer from "@/components/layout/Footer";
import SiteHeader from "@/components/layout/siteHeader/SiteHeader";
import SessionExpiredToast from "@/components/ui/SessionExpiredToast";
import DemoBanner from "@/features/demo/DemoBanner";
import AnalyticsTracker from "@/features/analytics/AnalyticsTracker";
import { NextPageWithLayout } from "@/data/types/next";
import { GuildProvider } from "@/hooks/auth/GuildContext";
import { createQueryClient } from "@/hooks/auth/sessionExpiry";
import { isApiError } from "@/services/apiError";
import "@/styles/global.css";

type AppPropsWithLayout = AppProps & {
  Component: NextPageWithLayout;
};

// 자체 배경으로 화면을 꽉 채우고 푸터까지 직접 렌더링하는 페이지들.
// 공용 좌우 여백과 공용 푸터를 모두 적용하지 않는다. `/`는 로그인 여부로 화면이 갈려 각자 붙인다.
const FULL_BLEED_PAGES = ["/", "/about", "/faq", "/guide", "/tournament"];

// 약관 문서는 자체 머리말만 쓴다.
const HEADERLESS_PAGES = ["/privacy", "/terms"];

/**
 * 재시도는 서버가 흔들렸을 때만 의미가 있다.
 * 404·403·409 같은 응답은 몇 번을 더 물어도 답이 같아서, 기본값(3회)대로 두면
 * 디바운스로 계속 쏘는 검색 쿼리에서 실패 요청만 4배가 된다.
 */
const shouldRetry = (failureCount: number, error: unknown): boolean => {
  if (failureCount >= 2) return false;
  if (!isApiError(error)) return false;
  return error.status >= 500 || error.isNetworkError;
};

const MyApp = ({ Component, pageProps }: AppPropsWithLayout) => {
  const [sessionExpired, setSessionExpired] = useState(false);
  const closeSessionExpired = useCallback(() => setSessionExpired(false), []);
  const [queryClient] = useState(() =>
    createQueryClient(
      {
        queries: { retry: shouldRetry },
        // 쓰기는 중복 실행이 부작용을 남길 수 있어 재시도하지 않는다.
        mutations: { retry: false },
      },
      () => setSessionExpired(true)
    )
  );
  const router = useRouter();

  // sprite 데이터 로드 최초 1회
  useSpriteLoader();

  // 페이지가 getLayout을 제공하면 그 레이아웃으로 감싸 렌더(라우트 전환 사이 레이아웃 유지)
  const getLayout = Component.getLayout ?? ((page) => page);

  const isFullBleed =
    FULL_BLEED_PAGES.includes(router.pathname) || router.pathname.startsWith("/board");

  return (
    <QueryClientProvider client={queryClient}>
      {/* useGuildManagement가 useQuery를 쓰므로 QueryClientProvider 안쪽이어야 한다. */}
      <GuildProvider>
        <div className="flex min-h-screen flex-col">
          {!HEADERLESS_PAGES.includes(router.pathname) && <SiteHeader />}
          {/* 좌우 여백은 여기서만 준다. 푸터는 이 바깥에 있어야 화면을 꽉 채운다. */}
          <div className={`flex-1 ${isFullBleed ? "" : "px-2 md:px-0"}`}>
            {getLayout(<Component {...pageProps} />)}
          </div>
          {!isFullBleed && <Footer />}
        </div>
        <SessionExpiredToast open={sessionExpired} onClose={closeSessionExpired} />
        <DemoBanner />
        <AnalyticsTracker />
      </GuildProvider>
    </QueryClientProvider>
  );
};

export default MyApp;
