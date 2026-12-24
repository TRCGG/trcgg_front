import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * 다른 주소로 이동하면 맨 위에서 시작한다. app 라우터는 소환사 A → B처럼 라우트가 같으면 스크롤을 그대로 둔다.
 * 뒤로·앞으로 가기는 브라우저가 되돌린 위치를 지킨다.
 */
const useScrollToTop = (pathname: string) => {
  const shownPath = useRef(pathname);
  const poppedPath = useRef<string | null>(null);

  useEffect(() => {
    const onPopState = () => {
      poppedPath.current = window.location.pathname;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useLayoutEffect(() => {
    if (shownPath.current === pathname) return;
    shownPath.current = pathname;
    const isPopped = poppedPath.current === pathname;
    poppedPath.current = null;
    if (!isPopped && !window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
};

export default useScrollToTop;
