import { NextRouter } from "next/router";

/** 같은 view-transition-name을 가진 요소가 두 페이지 사이를 날아가듯 이동한다. 지원하지 않으면 그냥 이동한다. */
const pushWithViewTransition = (router: NextRouter, href: string) => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (typeof document.startViewTransition !== "function" || reduceMotion) {
    router.push(href);
    return;
  }
  document.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        // 새 페이지가 그려진 뒤에 끝 화면을 찍어야 해서, 이동이 끝날 때까지 기다린다.
        const finish = () => {
          router.events.off("routeChangeComplete", finish);
          router.events.off("routeChangeError", finish);
          resolve();
        };
        router.events.on("routeChangeComplete", finish);
        router.events.on("routeChangeError", finish);
        router.push(href);
      })
  );
};

export default pushWithViewTransition;
