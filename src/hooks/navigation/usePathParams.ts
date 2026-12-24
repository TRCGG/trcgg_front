import { usePathname } from "next/navigation";
import { parsePathParams } from "@/utils/urlPath";

/**
 * 동적 주소의 값을 실제 주소에서 읽는다. app 라우터의 정적 export에서는 useParams()가 빌드 때 값만 준다.
 * @param pattern `/recruits/[recruitId]`처럼 값이 있는 자리까지의 라우트 경로
 */
const usePathParams = (pattern: string) => {
  const pathname = usePathname();
  if (pathname === null) return { isReady: false, params: {} as Partial<Record<string, string>> };
  return { isReady: true, params: parsePathParams(pattern, pathname) };
};

export default usePathParams;
