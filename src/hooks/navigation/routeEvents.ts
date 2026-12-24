import Router from "next/router";

/** 페이지 이동이 끝날 때마다 부른다. 돌려준 함수를 부르면 멈춘다. */
export const onRouteChange = (onComplete: () => void, onError?: () => void) => {
  Router.events.on("routeChangeComplete", onComplete);
  if (onError) Router.events.on("routeChangeError", onError);
  return () => {
    Router.events.off("routeChangeComplete", onComplete);
    if (onError) Router.events.off("routeChangeError", onError);
  };
};
