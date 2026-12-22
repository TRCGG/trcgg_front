import { useRef } from "react";

/** 값이 null이 돼도 마지막 값을 돌려준다. 닫히는 애니메이션 동안 창 내용이 비지 않게 할 때 쓴다. */
const useLastNonNull = <T>(value: T | null): T | null => {
  const last = useRef(value);
  if (value !== null) last.current = value;
  return last.current;
};

export default useLastNonNull;
