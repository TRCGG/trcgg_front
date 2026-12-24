import { useSearchParams } from "next/navigation";
import useHydrated from "@/hooks/common/useHydrated";

const EMPTY = new URLSearchParams();

// 빌드 때 useSearchParams를 부르면 그 화면이 정적 HTML에서 통째로 빠진다.
const useBrowserSearchParams: () => URLSearchParams =
  typeof window === "undefined" ? () => EMPTY : useSearchParams;

/** 주소의 쿼리스트링. 정적 HTML에는 쿼리가 없어서, 브라우저가 주소를 읽기 전에는 isReady가 false다. */
const useQueryParams = () => {
  const isReady = useHydrated();
  const params = useBrowserSearchParams();
  return { isReady, params: isReady ? params : EMPTY };
};

export default useQueryParams;
