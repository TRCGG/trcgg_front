import React, { ReactNode, useCallback, useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

interface Props {
  content: ReactNode;
  children: ReactNode;
  className?: string;
  compact?: boolean;
}

const EDGE_GAP = 8;

const Tooltip = ({ content, children, className = "", compact = false }: Props) => {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const [mounted, setMounted] = useState(false);
  const [shift, setShift] = useState(0);
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setCoords({ top: rect.top, left: rect.left + rect.width / 2 });
  };

  // 화면 끝에 있는 요소의 말풍선이 잘리지 않게 안쪽으로 민다. ref 콜백이라 그리기 전에 반영된다.
  const fitToViewport = useCallback(
    (bubble: HTMLDivElement | null) => {
      if (!bubble) return;
      const min = EDGE_GAP + bubble.offsetWidth / 2;
      const max = document.documentElement.clientWidth - min;
      setShift(Math.max(min, Math.min(max, coords.left)) - coords.left);
    },
    [coords.left]
  );

  const show = () => {
    updatePosition();
    setIsVisible(true);
  };

  const hide = () => setIsVisible(false);

  // 모바일: 툴팁이 열려 있을 때 바깥을 탭하거나 스크롤하면 닫는다.
  useEffect(() => {
    if (!isVisible) return undefined;
    const handleOutside = (e: Event) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target as Node)) hide();
    };
    document.addEventListener("touchstart", handleOutside);
    window.addEventListener("scroll", hide, true);
    return () => {
      document.removeEventListener("touchstart", handleOutside);
      window.removeEventListener("scroll", hide, true);
    };
  }, [isVisible]);

  return (
    <div
      ref={triggerRef}
      className={`relative inline-block ${className}`}
      onMouseEnter={show}
      onMouseLeave={hide}
      onTouchStart={show}
    >
      {children}
      {mounted &&
        isVisible &&
        content &&
        createPortal(
          <div
            ref={fitToViewport}
            role="tooltip"
            className="pointer-events-none fixed z-[9999] -translate-x-1/2 -translate-y-full animate-fadeIn motion-reduce:animate-none"
            style={{ top: coords.top - 8, left: coords.left + shift }}
          >
            <div
              className={`${"rounded-lg border border-surface-toastBorder bg-surface-toast text-primary1 shadow-[0_8px_24px_theme(colors.black/0.45)]"} px-3 py-2 text-left text-xs leading-relaxed sm:text-[13px] ${
                compact
                  ? "w-max max-w-[calc(100vw-16px)] break-words"
                  : "w-[180px] max-w-[240px] sm:w-[240px] sm:max-w-[320px] whitespace-normal break-words"
              }`}
            >
              {content}
            </div>
            <div
              aria-hidden="true"
              style={{ marginLeft: -shift }}
              className="absolute left-1/2 top-full -mt-[5px] -translate-x-1/2 h-2.5 w-2.5 rotate-45 border-b border-r border-surface-toastBorder bg-surface-toast"
            />
          </div>,
          document.body
        )}
    </div>
  );
};

export default Tooltip;
