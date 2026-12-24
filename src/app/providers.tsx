"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { ReactNode, useState } from "react";
import { RouteChangeNotifier } from "@/hooks/navigation/routeEvents";
import useRoutePath, { RoutePathProvider } from "@/hooks/navigation/useRoutePath";
import useSpriteLoader from "@/hooks/common/useSpriteLoader";
import Footer from "@/components/layout/Footer";
import SiteHeader from "@/components/layout/siteHeader/SiteHeader";
import Toast from "@/components/ui/Toast";
import useToastMessage from "@/hooks/common/useToastMessage";
import DemoBanner from "@/features/demo/DemoBanner";
import AnalyticsTracker from "@/features/analytics/AnalyticsTracker";
import { GuildProvider } from "@/hooks/auth/GuildContext";
import { createQueryClient } from "@/hooks/auth/sessionExpiry";
import { isRetryableError } from "@/services/apiError";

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
  return isRetryableError(error);
};

const AppFrame = ({ children }: { children: ReactNode }) => {
  const routePath = useRoutePath();
  const isFullBleed = FULL_BLEED_PAGES.includes(routePath) || routePath.startsWith("/board");

  return (
    <div className="flex min-h-screen flex-col">
      {!HEADERLESS_PAGES.includes(routePath) && <SiteHeader />}
      {/* 좌우 여백은 여기서만 준다. 푸터는 이 바깥에 있어야 화면을 꽉 채운다. */}
      <div className={`flex-1 ${isFullBleed ? "" : "px-2 md:px-0"}`}>{children}</div>
      {!isFullBleed && <Footer />}
    </div>
  );
};

const Providers = ({ children }: { children: ReactNode }) => {
  const sessionToast = useToastMessage();
  const [queryClient] = useState(() =>
    createQueryClient(
      {
        queries: { retry: shouldRetry },
        // 쓰기는 중복 실행이 부작용을 남길 수 있어 재시도하지 않는다.
        mutations: { retry: false },
      },
      (isDraftKept) =>
        sessionToast.show(
          isDraftKept
            ? "로그인이 만료되었습니다. 다시 로그인하면 작성하던 내용을 이어서 쓸 수 있습니다."
            : "로그인이 만료되었습니다. 다시 로그인해 주세요.",
          { tone: "error" }
        )
    )
  );

  // sprite 데이터 로드 최초 1회
  useSpriteLoader();

  return (
    <QueryClientProvider client={queryClient}>
      {/* useGuildManagement가 useQuery를 쓰므로 QueryClientProvider 안쪽이어야 한다. */}
      <GuildProvider>
        <RoutePathProvider>
          <AppFrame>{children}</AppFrame>
        </RoutePathProvider>
        <Toast toast={sessionToast} />
        <DemoBanner />
        <AnalyticsTracker />
        <RouteChangeNotifier />
      </GuildProvider>
    </QueryClientProvider>
  );
};

export default Providers;
