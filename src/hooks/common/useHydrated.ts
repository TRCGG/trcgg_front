import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** 미리 만든 HTML과 맞추는 첫 렌더에서는 false다. 빌드 때 알 수 없는 값(주소, 오늘 날짜)은 true가 된 뒤에 그린다. */
const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

export default useHydrated;
