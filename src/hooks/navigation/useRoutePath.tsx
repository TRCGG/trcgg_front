import { createContext, ReactNode, useContext } from "react";
import { useSelectedLayoutSegments } from "next/navigation";

const RoutePathContext = createContext("");

/** 최상위 레이아웃 바로 안에 둔다. useSelectedLayoutSegments는 부르는 자리의 레이아웃부터 센다. */
export const RoutePathProvider = ({ children }: { children: ReactNode }) => {
  const routePath = `/${useSelectedLayoutSegments().join("/")}`;
  return <RoutePathContext.Provider value={routePath}>{children}</RoutePathContext.Provider>;
};

/**
 * 지금 라우트의 경로. 동적 주소는 실제 값 대신 `/board/_`처럼 나온다.
 * 없는 주소의 404 화면에서는 실제 주소가 나오지 않아 `/board/a/b`를 게시판으로 치지 않는다.
 */
const useRoutePath = () => useContext(RoutePathContext);

export default useRoutePath;
