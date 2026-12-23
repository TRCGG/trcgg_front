import { useEffect, useRef, useState } from "react";

/** 이만큼(px) 당긴 뒤 놓으면 새로고침한다. */
export const PULL_THRESHOLD = 72;
const MAX_PULL = 112;
// 손가락이 움직인 거리보다 덜 내려오게 해 당기는 저항감을 준다.
const RESISTANCE = 0.5;

/** 따로 스크롤되는 목록 안에서 시작한 터치는 그 목록을 움직이려는 것이다. */
const isInsideScroller = (target: EventTarget | null) => {
  let node = target instanceof Element ? target : null;
  while (node && node !== document.body) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight) {
      return true;
    }
    node = node.parentElement;
  }
  return false;
};

/**
 * 페이지 맨 위에서 아래로 당겼다 놓으면 onRefresh를 부른다. 터치 기기에서만 동작한다.
 * 당기는 동안에는 브라우저 기본 '당겨서 새로고침'(페이지 전체 리로드)을 막는다.
 */
const usePullToRefresh = (onRefresh: () => Promise<unknown>, enabled = true) => {
  const [pull, setPull] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const start = useRef<{ x: number; y: number } | null>(null);
  const direction = useRef<"vertical" | "horizontal" | null>(null);
  const pullRef = useRef(0);
  const refreshingRef = useRef(false);
  const onRefreshRef = useRef(onRefresh);
  onRefreshRef.current = onRefresh;

  useEffect(() => {
    if (!enabled) return undefined;

    const setPullValue = (value: number) => {
      pullRef.current = value;
      setPull(value);
    };

    const onStart = (e: TouchEvent) => {
      const wasPulling = start.current !== null;
      start.current = null;
      direction.current = null;
      if (refreshingRef.current) return;
      // 당기는 중에 두 번째 손가락이 닿으면 당기기를 취소한다.
      if (wasPulling) {
        setIsDragging(false);
        setPullValue(0);
      }
      if (window.scrollY > 0 || e.touches.length !== 1) return;
      if (document.body.style.overflow === "hidden" || isInsideScroller(e.target)) return;
      start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const onMove = (e: TouchEvent) => {
      if (!start.current) return;
      const dx = e.touches[0].clientX - start.current.x;
      const dy = e.touches[0].clientY - start.current.y;
      // 탭 바처럼 가로로 넘기는 영역을 쓸 때는 당기기로 보지 않는다.
      if (!direction.current) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        direction.current = Math.abs(dx) > Math.abs(dy) ? "horizontal" : "vertical";
      }
      if (direction.current === "horizontal") return;
      if (dy <= 0 || window.scrollY > 0) {
        if (pullRef.current) setPullValue(0);
        return;
      }
      if (e.cancelable) e.preventDefault();
      setIsDragging(true);
      setPullValue(Math.min(MAX_PULL, dy * RESISTANCE));
    };

    const onEnd = () => {
      if (!start.current) return;
      start.current = null;
      setIsDragging(false);
      if (pullRef.current < PULL_THRESHOLD) {
        setPullValue(0);
        return;
      }
      refreshingRef.current = true;
      setIsRefreshing(true);
      setPullValue(PULL_THRESHOLD);
      onRefreshRef.current().finally(() => {
        refreshingRef.current = false;
        setIsRefreshing(false);
        setPullValue(0);
      });
    };

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onEnd);
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, [enabled]);

  return { pull, isDragging, isRefreshing, progress: Math.min(1, pull / PULL_THRESHOLD) };
};

export default usePullToRefresh;
