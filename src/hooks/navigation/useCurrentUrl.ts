import { usePathname } from "next/navigation";
import useQueryParams from "./useQueryParams";

/** 쿼리까지 포함한 지금 주소. 주소가 바뀔 때 할 일이 있는 effect에서 쓴다. 클릭 시점의 주소는 currentPath()로 읽는다. */
const useCurrentUrl = () => {
  const pathname = usePathname();
  const query = useQueryParams().params.toString();
  return query ? `${pathname}?${query}` : pathname;
};

export default useCurrentUrl;
