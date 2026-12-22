import { useCallback, useEffect, useRef, useState } from "react";

const STEP = 10;

/**
 * 긴 순위표를 10개씩 늘려 보여 준다. 반환한 sentinelRef를 목록 끝 요소에 달면,
 * 그 요소가 화면에 들어올 때 다음 10개를 더 그린다. resetKey가 바뀌면 처음 10개로 돌아간다.
 */
const useIncrementalReveal = <T>(items: T[], resetKey: string) => {
  const [count, setCount] = useState(STEP);
  const observer = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    setCount(STEP);
  }, [resetKey]);

  const hasMore = items.length > count;

  // 더 그린 뒤에도 끝 요소가 화면 안에 있으면 콜백이 다시 오지 않으므로, count가 바뀔 때마다 다시 관찰한다.
  const sentinelRef = useCallback(
    (node: HTMLElement | null) => {
      observer.current?.disconnect();
      observer.current = null;
      if (!node) return;
      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore) setCount(count + STEP);
        },
        { threshold: 1.0 }
      );
      observer.current.observe(node);
    },
    [count, hasMore]
  );

  return { visible: items.slice(0, count), hasMore, sentinelRef };
};

export default useIncrementalReveal;
