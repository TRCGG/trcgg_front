import type { Metadata } from "next";
import { ReactNode } from "react";
import { AUTH_HINT_ATTR, AUTH_HINT_KEY } from "@/constants/authHint";
import { SITE_URL } from "@/constants/pageMetadata";
import "@/styles/global.css";
import Providers from "./providers";
import StyledJsxRegistry from "./StyledJsxRegistry";

const DESCRIPTION =
  "리그 오브 레전드 내전 전적 검색. 리플레이를 올리면 디스코드 클랜 단위로 전적·챔피언 통계·상대전적이 쌓입니다.";
const OG_IMAGE = `${SITE_URL}/og-image.png`;

// 제목은 두지 않는다. 데이터로 제목을 정하는 화면은 본문에서 <title>을 그리는데, 여기에도 있으면 둘이 된다.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  description: DESCRIPTION,
  icons: {
    icon: { url: "/og-mini.png", type: "image/png" },
    shortcut: { url: "/og-mini.png", type: "image/png" },
    apple: "/og-mini.png",
  },
  openGraph: {
    type: "website",
    siteName: "GMOK.KR",
    title: "롤 내전 전적·통계 - 지목 | GMOK.KR",
    description: DESCRIPTION,
    images: { url: OG_IMAGE, width: 1200, height: 630 },
    url: SITE_URL,
  },
  twitter: { card: "summary_large_image", images: OG_IMAGE },
};

const RootLayout = ({ children }: { children: ReactNode }) => (
  // 아래 인라인 스크립트가 하이드레이션 전에 html에 속성을 붙인다.
  <html lang="ko" data-scroll-behavior="smooth" suppressHydrationWarning>
    <head>
      {/* CSS @import로 두면 앱 CSS를 받은 뒤에야 요청이 시작돼 렌더링 차단이 길어진다. */}
      <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        crossOrigin="anonymous"
      />
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "GMOK.KR",
            alternateName: ["GMOK", "지목"],
            url: `${SITE_URL}/`,
          }),
        }}
      />
      {/* 첫 페인트 전에 실행돼야 해서 next/script가 아닌 동기 인라인 스크립트로 둔다. */}
      <script
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{
          __html: `try{if(localStorage.getItem("${AUTH_HINT_KEY}"))document.documentElement.setAttribute("${AUTH_HINT_ATTR}","")}catch(e){}`,
        }}
      />
      <script
        async
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7631028154389969"
        crossOrigin="anonymous"
      />
    </head>
    <body className="min-w-[360px]">
      <StyledJsxRegistry>
        <Providers>{children}</Providers>
      </StyledJsxRegistry>
    </body>
  </html>
);

export default RootLayout;
