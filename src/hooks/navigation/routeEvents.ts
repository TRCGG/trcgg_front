import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import useCurrentUrl from "./useCurrentUrl";
import useScrollToTop from "./useScrollToTop";

const listeners = new Set<() => void>();

/** 페이지 이동이 끝날 때마다 부른다. 돌려준 함수를 부르면 멈춘다. */
export const onRouteChange = (onComplete: () => void) => {
  listeners.add(onComplete);
  return () => {
    listeners.delete(onComplete);
  };
};

/** app 라우터에는 이동 완료 이벤트가 없어, 새 주소의 화면이 그려진 뒤 알린다. 최상위에 하나만 둔다. */
export const RouteChangeNotifier = () => {
  const url = useCurrentUrl();
  const notifiedUrl = useRef(url);
  useScrollToTop(usePathname());

  useEffect(() => {
    if (notifiedUrl.current === url) return;
    notifiedUrl.current = url;
    listeners.forEach((listener) => listener());
  }, [url]);

  return null;
};
