"use client";

import "@/styles/global.css";

/** 헤더처럼 모든 화면이 함께 쓰는 부분이 깨졌을 때 쓴다. 최상위 레이아웃을 대신하므로 html부터 그린다. */
const GlobalError = () => (
  <html lang="ko">
    <body>
      <title>오류가 발생했습니다 - GMOK</title>
      <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <h1 className="text-xl font-semibold text-surface-heading">화면을 표시하지 못했습니다</h1>
        <p role="alert" className="mt-2 text-sm text-surface-muted">
          잠시 후 새로고침해 주세요.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 h-10 rounded-lg bg-surface-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-surface-accentHover"
        >
          새로고침
        </button>
      </main>
    </body>
  </html>
);

export default GlobalError;
