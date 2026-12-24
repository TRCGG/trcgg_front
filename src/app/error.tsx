"use client";

import Link from "next/link";

const BUTTON = "inline-flex h-10 items-center rounded-lg px-5 text-sm transition-colors";

const ErrorPage = () => (
  <main className="mx-auto flex w-full max-w-[1080px] flex-col items-center px-4 py-24 text-center">
    <title>오류가 발생했습니다 - GMOK</title>
    <h1 className="text-xl font-semibold text-surface-heading">화면을 표시하지 못했습니다</h1>
    <p role="alert" className="mt-2 text-sm text-surface-muted">
      잠시 후 새로고침해 주세요. 계속되면 디스코드로 알려 주세요.
    </p>
    <div className="mt-6 flex gap-2">
      <button
        type="button"
        // 문제가 된 응답이 캐시에 남아 있어, 화면만 다시 그리면 같은 오류가 난다.
        onClick={() => window.location.reload()}
        className={`${BUTTON} bg-surface-accent font-semibold text-white hover:bg-surface-accentHover`}
      >
        새로고침
      </button>
      <Link
        href="/"
        className={`${BUTTON} border border-surface-chipBorder text-primary1 hover:border-surface-hoverBorder hover:bg-surface-hoverBg`}
      >
        홈으로
      </Link>
    </div>
  </main>
);

export default ErrorPage;
