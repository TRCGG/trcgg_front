// components/ui/Modal.tsx
import { AnimationEvent, ReactNode, useEffect, useState } from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  panelClassName?: string;
  animated?: boolean;
}

/** 계정·대회 화면처럼 surface 카드 톤을 쓰는 화면의 모달 패널 */
export const SURFACE_PANEL_CLASS =
  "relative cursor-default rounded-2xl border border-surface-cardBorder bg-surface-card p-6 text-left text-white shadow-[0_24px_48px_theme(colors.black/0.5)]";

const DEFAULT_PANEL_CLASS =
  "bg-darkBg1 text-white p-6 rounded-md shadow-xl min-w-[300px] relative cursor-default";

const Modal = ({
  isOpen,
  onClose,
  children,
  panelClassName = DEFAULT_PANEL_CLASS,
  animated = false,
}: ModalProps) => {
  const [isMounted, setIsMounted] = useState(isOpen);

  useEffect(() => {
    if (isOpen) setIsMounted(true);
  }, [isOpen]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose]);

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

  const isClosing = animated && !isOpen && isMounted;
  if (!isOpen && !isClosing) return null;

  const overlayAnimation = isClosing ? "animate-fadeOut pointer-events-none" : "animate-fadeIn";
  const panelAnimation = isClosing ? "animate-modalOut" : "animate-modalIn";

  const handleAnimationEnd = (e: AnimationEvent<HTMLButtonElement>) => {
    if (isClosing && e.target === e.currentTarget) setIsMounted(false);
  };

  return (
    <button
      type="button"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 cursor-default ${
        animated ? `${overlayAnimation} motion-reduce:[animation-duration:1ms]` : ""
      }`}
      onClick={onClose}
      onAnimationEnd={handleAnimationEnd}
    >
      <button
        type="button"
        className={`${panelClassName} ${
          animated ? `${panelAnimation} motion-reduce:[animation-duration:1ms]` : ""
        }`}
        onClick={(e) => e.stopPropagation()} // 모달 내부 클릭 방지
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-2 right-4 text-2xl font-bold"
        >
          ×
        </button>
        {children}
      </button>
    </button>
  );
};

export default Modal;
