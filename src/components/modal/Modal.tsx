import { AnimationEvent, ReactNode, useEffect, useRef, useState } from "react";

interface ModalProps {
  /** 스크린리더가 읽는 창 이름 */
  label: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  panelClassName?: string;
  animated?: boolean;
}

/** 계정·대회 화면처럼 surface 카드 톤을 쓰는 화면의 모달 패널 */
export const SURFACE_PANEL_CLASS =
  "relative cursor-default rounded-2xl border border-surface-cardBorder bg-surface-card p-6 text-left text-white shadow-[0_24px_48px_theme(colors.black/0.5)]";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]';

/** Tab이 창 밖으로 나가지 않게 끝에서 처음으로, 처음에서 끝으로 돌린다. */
const keepTabInside = (e: KeyboardEvent, panel: HTMLElement) => {
  const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (item) => item.offsetParent !== null
  );
  if (items.length === 0) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  const isOutside = !panel.contains(active) || active === panel;
  if (e.shiftKey && (active === first || isOutside)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (active === last || isOutside)) {
    e.preventDefault();
    first.focus();
  }
};

const Modal = ({
  label,
  isOpen,
  onClose,
  children,
  panelClassName = SURFACE_PANEL_CLASS,
  animated = false,
}: ModalProps) => {
  const [isMounted, setIsMounted] = useState(isOpen);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) setIsMounted(true);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panelRef.current) keepTabInside(e, panelRef.current);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const opener = document.activeElement;
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const isClosing = animated && !isOpen && isMounted;
  if (!isOpen && !isClosing) return null;

  const overlayAnimation = isClosing ? "animate-fadeOut" : "animate-fadeIn";
  const panelAnimation = isClosing ? "animate-modalOut" : "animate-modalIn";

  const handleAnimationEnd = (e: AnimationEvent<HTMLButtonElement>) => {
    if (isClosing && e.target === e.currentTarget) setIsMounted(false);
  };

  // 패널을 버튼 안에 두면 입력칸에 포커스가 안 가는 브라우저가 있어, 배경 버튼과 패널을 형제로 둔다.
  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center ${
        isClosing ? "pointer-events-none" : ""
      }`}
    >
      <button
        type="button"
        aria-label="닫기"
        tabIndex={-1}
        className={`absolute inset-0 cursor-default bg-black/50 ${
          animated ? `${overlayAnimation} motion-reduce:[animation-duration:1ms]` : ""
        }`}
        onClick={onClose}
        onAnimationEnd={handleAnimationEnd}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={`${panelClassName} outline-none ${
          animated ? `${panelAnimation} motion-reduce:[animation-duration:1ms]` : ""
        }`}
      >
        <button
          type="button"
          aria-label="닫기"
          onClick={onClose}
          className="absolute right-4 top-2 text-2xl font-bold"
        >
          ×
        </button>
        {children}
      </div>
    </div>
  );
};

export default Modal;
