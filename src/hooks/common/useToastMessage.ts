import { useCallback, useEffect, useRef, useState } from "react";

const TOAST_MS = 3000;
// 되돌리기 버튼을 누를 시간을 준다.
const TOAST_WITH_ACTION_MS = 5000;

export type ToastTone = "success" | "error";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  tone?: ToastTone;
  action?: ToastAction;
}

export interface ToastItem {
  /** 같은 문구를 연달아 띄워도 애니메이션·타이머 막대가 처음부터 다시 돌게 하는 값 */
  id: number;
  message: string;
  tone: ToastTone;
  action: ToastAction | null;
  durationMs: number;
}

export type ShowToast = (message: string, options?: ToastOptions) => void;

/** 잠깐 보였다 사라지는 안내. 새 안내가 오면 이전 것을 바꾸고 타이머를 다시 잰다. */
const useToastMessage = () => {
  const [item, setItem] = useState<ToastItem | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seq = useRef(0);

  const hide = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setItem(null);
  }, []);

  const show = useCallback<ShowToast>(
    (message, { tone = "success", action } = {}) => {
      if (timer.current) clearTimeout(timer.current);
      const durationMs = action ? TOAST_WITH_ACTION_MS : TOAST_MS;
      seq.current += 1;
      setItem({ id: seq.current, message, tone, action: action ?? null, durationMs });
      timer.current = setTimeout(hide, durationMs);
    },
    [hide]
  );

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  return { item, show, hide };
};

export type ToastState = ReturnType<typeof useToastMessage>;

export default useToastMessage;
