import { usePathname } from "next/navigation";
import useHydrated from "@/hooks/common/useHydrated";
import { parsePathParams } from "@/utils/urlPath";

/**
 * 동적 주소의 값을 실제 주소에서 읽는다. 정적 export에서는 useParams()가 빌드 때 넣은 `_`만 준다.
 * @param pattern `/recruits/[recruitId]`처럼 값이 있는 자리까지의 라우트 경로
 */
const usePathParams = (pattern: string) => {
  const pathname = usePathname();
  const isReady = useHydrated();
  if (!isReady) return { isReady, params: {} as Partial<Record<string, string>> };
  return { isReady, params: parsePathParams(pattern, pathname) };
};

export default usePathParams;
