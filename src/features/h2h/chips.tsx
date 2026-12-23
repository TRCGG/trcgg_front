import { useEffect, useRef, useState } from "react";

interface SameLaneChipProps {
  active?: boolean;
  onChange?: (next: boolean) => void;
}

// 맞라인만 토글 — 챔피언 매치업 / 최근 맞대결 공용. 칩보다 가벼운 체크 모양으로 둔다.
export const SameLaneChip = ({ active = false, onChange }: SameLaneChipProps) => (
  <button
    type="button"
    role="switch"
    onClick={() => onChange?.(!active)}
    aria-checked={active}
    className={`flex h-7 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-1.5 text-xs transition-colors hover:text-surface-heading focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText ${
      active ? "text-surface-heading" : "text-surface-subtle"
    }`}
  >
    <span
      aria-hidden="true"
      className={`grid h-3.5 w-3.5 place-items-center rounded-[4px] border transition-colors ${
        active ? "border-blueText bg-blueText" : "border-surface-hoverBorder"
      }`}
    >
      {active && (
        <svg
          width={10}
          height={10}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-surface-card"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      )}
    </span>
    맞라인만
  </button>
);

export interface SortOption<T extends string> {
  key: T;
  label: string;
}

interface SortChipProps<T extends string> {
  value: T;
  options: SortOption<T>[];
  onChange: (key: T) => void;
}

// 정렬 칩 — 클릭 시 정렬 옵션 드롭다운
export const SortChip = <T extends string>({ value, options, onChange }: SortChipProps<T>) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const current = options.find((o) => o.key === value) ?? options[0];

  useEffect(() => {
    if (!open) return undefined;
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex h-7 cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-2 text-xs text-surface-subtle transition-colors hover:bg-surface-hoverBg hover:text-surface-heading focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText"
      >
        {current.label}
        <svg
          width={10}
          height={10}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          className="transition-transform duration-[120ms]"
          style={{ transform: open ? "rotate(180deg)" : "none" }}
        >
          <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className="absolute right-0 top-[calc(100%+4px)] z-20 min-w-[104px] overflow-hidden rounded-lg border border-surface-cardBorder bg-surface-card p-1 shadow-[0_16px_32px_theme(colors.black/0.45)]">
          {options.map((o) => {
            const active = o.key === value;
            return (
              <button
                key={o.key}
                type="button"
                onClick={() => {
                  onChange(o.key);
                  setOpen(false);
                }}
                className={`block h-8 w-full cursor-pointer whitespace-nowrap rounded-md border-none bg-transparent px-2.5 text-left text-xs transition-colors hover:bg-surface-hoverBg ${
                  active ? "text-blueText" : "text-primary1"
                }`}
              >
                {o.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
