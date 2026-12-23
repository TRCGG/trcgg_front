import { CSSProperties, useEffect, useState } from "react";
import type { ToastItem, ToastState } from "@/hooks/common/useToastMessage";

const EXIT_MS = 180;

const TONE = {
  success: {
    iconWrap: "bg-surface-success/15 text-surface-success",
    bar: "bg-surface-success",
    path: "M5 12.5l4.5 4.5L19 7.5",
  },
  error: {
    iconWrap: "bg-redText/15 text-redText",
    bar: "bg-redText",
    path: "M12 7v6M12 17h.01",
  },
} as const;

/** 사라질 때도 내려가는 애니메이션을 보여 주려고, 훅이 비운 뒤에도 마지막 안내를 잠깐 붙잡아 둔다. */
const useLeavingItem = (item: ToastItem | null) => {
  const [shown, setShown] = useState<ToastItem | null>(item);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    if (item) {
      setShown(item);
      setIsLeaving(false);
      return undefined;
    }
    setIsLeaving(true);
    const t = setTimeout(() => setShown(null), EXIT_MS);
    return () => clearTimeout(t);
  }, [item]);

  return { shown, isLeaving };
};

/** useToastMessage와 짝. 화면 하단 가운데에서 올라온다. */
const Toast = ({ toast }: { toast: ToastState }) => {
  const { shown, isLeaving } = useLeavingItem(toast.item);
  if (!shown) return null;
  const tone = TONE[shown.tone];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-8 z-[110] flex justify-center px-4">
      <div
        key={shown.id}
        role={shown.tone === "error" ? "alert" : "status"}
        className={`pointer-events-auto relative flex min-w-[300px] max-w-[480px] items-center gap-3 overflow-hidden rounded-2xl border border-surface-toastBorder bg-surface-toast py-3 pl-3.5 pr-3 shadow-[0_24px_48px_-8px_theme(colors.black/0.6),0_0_0_1px_theme(colors.black/0.2)] motion-reduce:animate-none max-sm:min-w-0 max-sm:flex-1 ${
          isLeaving ? "animate-toastOut" : "animate-toastIn"
        }`}
      >
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${tone.iconWrap}`}
        >
          <svg
            aria-hidden="true"
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={tone.path} />
          </svg>
        </span>
        <span className="min-w-0 flex-1 text-sm font-medium leading-snug text-surface-heading">
          {shown.message}
        </span>
        {shown.action && (
          <button
            type="button"
            disabled={isLeaving}
            onClick={() => {
              const { onClick } = shown.action ?? {};
              toast.hide();
              onClick?.();
            }}
            className="h-8 shrink-0 rounded-lg bg-blueText/15 px-3 text-[13px] font-semibold text-blueText transition-colors hover:bg-blueText/25"
          >
            {shown.action.label}
          </button>
        )}
        <span
          aria-hidden="true"
          className={`absolute bottom-0 left-0 h-0.5 w-full origin-left animate-toastTimer opacity-70 motion-reduce:hidden ${tone.bar}`}
          style={{ "--toast-ms": `${shown.durationMs}ms` } as CSSProperties}
        />
      </div>
    </div>
  );
};

export default Toast;
