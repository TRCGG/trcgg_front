import type { NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";

const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueText";

const NotFound: NextPage = () => {
  const router = useRouter();

  // 새 탭으로 바로 열었으면 돌아갈 기록이 없다.
  const goBack = () => (window.history.length > 1 ? router.back() : router.push("/"));

  return (
    <>
      <Head>
        <title>페이지를 찾을 수 없습니다 - GMOK</title>
      </Head>
      <main className="site-container flex min-h-[calc(100vh-260px)] flex-col items-center justify-center py-16 text-center">
        <p
          aria-hidden="true"
          className="select-none bg-gradient-to-b from-surface-subtle to-surface-cardBorder bg-clip-text text-[88px] font-bold leading-none tracking-[-4px] text-transparent md:text-[120px]"
        >
          404
        </p>
        <h1 className="mt-6 text-xl font-bold text-surface-heading md:text-2xl">
          페이지를 찾을 수 없어요
        </h1>
        <p className="mt-2 max-w-[360px] text-sm leading-relaxed text-surface-muted">
          주소가 잘못되었거나, 페이지가 옮겨졌거나 삭제되었을 수 있어요.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <Link href="/">
            <a
              className={`inline-flex h-11 items-center rounded-xl bg-surface-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-surface-accentHover ${FOCUS_RING}`}
            >
              홈으로
            </a>
          </Link>
          <button
            type="button"
            onClick={goBack}
            className={`inline-flex h-11 items-center rounded-xl border border-surface-chipBorder bg-surface-card px-5 text-sm text-primary1 transition-colors hover:border-surface-hoverBorder hover:bg-surface-hoverBg hover:text-surface-heading ${FOCUS_RING}`}
          >
            이전 페이지
          </button>
        </div>

        <Link href="/guide">
          <a
            className={`mt-5 rounded text-[13px] text-surface-muted transition-colors hover:text-blueText ${FOCUS_RING}`}
          >
            GMOK 이용방법 보기 →
          </a>
        </Link>
      </main>
    </>
  );
};

export default NotFound;
