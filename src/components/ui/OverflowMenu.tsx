import { useEffect, useRef, useState } from "react";

export interface OverflowMenuItem {
  label: string;
  onSelect: () => void;
  disabled?: boolean;
  /** 되돌릴 수 없는 항목. 빨간 글씨로, 구분선 아래에 모인다. */
  danger?: boolean;
}

interface Props {
  items: OverflowMenuItem[];
  label?: string;
}

const OverflowMenu = ({ items, label = "더보기" }: Props) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (items.length === 0) return null;

  const normal = items.filter((item) => !item.danger);
  const danger = items.filter((item) => item.danger);

  const renderItem = (item: OverflowMenuItem) => (
    <button
      key={item.label}
      type="button"
      disabled={item.disabled}
      onClick={() => {
        // 메뉴 항목은 곧 사라지므로, 이어서 열린 창이 닫힐 때 돌아올 자리를 남긴다.
        triggerRef.current?.focus();
        setOpen(false);
        item.onSelect();
      }}
      role="menuitem"
      className={`flex h-9 w-full items-center whitespace-nowrap rounded-lg px-2.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        item.danger
          ? "text-redText hover:enabled:bg-redText/10"
          : "text-primary1 hover:enabled:bg-surface-hoverBg hover:enabled:text-surface-heading"
      }`}
    >
      {item.label}
    </button>
  );

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex h-[38px] w-[38px] items-center justify-center rounded-lg border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueText ${
          open
            ? "border-surface-hoverBorder bg-surface-hoverBg text-surface-heading"
            : "border-surface-chipBorder bg-surface-chip text-surface-subtle hover:border-surface-hoverBorder hover:text-surface-heading"
        }`}
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="5" cy="12" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="19" cy="12" r="1.8" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-30 mt-2 min-w-[180px] animate-fadeIn rounded-xl border border-surface-cardBorder bg-surface-card p-1.5 shadow-[0_16px_32px_theme(colors.black/0.45)] motion-reduce:animate-none"
        >
          {normal.map(renderItem)}
          {normal.length > 0 && danger.length > 0 && (
            <div className="mx-1 my-1 h-px bg-surface-rowLine" aria-hidden="true" />
          )}
          {danger.map(renderItem)}
        </div>
      )}
    </div>
  );
};

export default OverflowMenu;
