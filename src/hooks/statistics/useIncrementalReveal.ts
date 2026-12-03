import { useCallback, useEffect, useRef, useState } from "react";

const STEP = 10;

/**
 * 긴 순위표를 10개씩 늘려 보여 준다. 반환한 sentinelRef를 목록 끝 요소에 달면,
 * 그 요소가 화면에 들어올 때 다음 10개를 더 그린다. resetKey가 바뀌면 처음 10개로 돌아간다.
 */
const useIncrementalReveal = <T>(items: T[], resetKey: string) => {
  const [count, setCount] = useState(STEP);
  const observer = useRef<IntersectionObserver | null>(null);
  const hasMoreRef = useRef(false);

  useEffect(() => {
    setCount(STEP);
  }, [resetKey]);

  const hasMore = items.length > count;
  hasMoreRef.current = hasMore;

  const sentinelRef = useCallback((node: HTMLElement | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!node) return;
    observer.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMoreRef.current) setCount((prev) => prev + STEP);
      },
      { threshold: 1.0 }
    );
    observer.current.observe(node);
  }, []);

  return { visible: items.slice(0, count), hasMore, sentinelRef };
};

export default useIncrementalReveal;
