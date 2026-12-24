import { useSearchParams } from "next/navigation";
import { useRouter } from "next/router";

/** 주소의 쿼리스트링. 정적 HTML에는 쿼리가 없어서, 브라우저가 주소를 읽기 전에는 isReady가 false다. */
const useQueryParams = () => {
  const { isReady } = useRouter();
  const params = useSearchParams();
  return { isReady, params };
};

export default useQueryParams;
