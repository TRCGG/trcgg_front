import { ReactNode, useId } from "react";
import SkeletonBar from "@/components/ui/SkeletonBar";

export const CARD_CLASS = "rounded-[14px] border border-surface-cardBorder bg-surface-card";

export const ClanCard = ({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) => <div className={`${CARD_CLASS} ${className}`}>{children}</div>;

const SearchIcon = () => (
  <svg
    aria-hidden="true"
    className="h-[15px] w-[15px] shrink-0 text-surface-muted"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
  >
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </svg>
);

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}

export const ClanSearchField = ({
  value,
  onChange,
  placeholder,
  className = "",
}: SearchFieldProps) => {
  const inputId = useId();
  return (
    <label
      htmlFor={inputId}
      className={`flex h-9 items-center gap-2 rounded-lg border border-surface-chipBorder bg-surface-field px-3.5 focus-within:border-surface-hoverBorder ${className}`}
    >
      <SearchIcon />
      <span className="sr-only">{placeholder}</span>
      <input
        id={inputId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 border-none bg-transparent text-base text-surface-heading outline-none md:text-[13px] placeholder:text-surface-muted"
      />
    </label>
  );
};

const PAGE_BUTTON =
  "flex h-8 w-8 items-center justify-center rounded-lg border border-surface-chipBorder text-surface-subtle transition-colors hover:enabled:border-surface-hoverBorder hover:enabled:bg-surface-hoverBg hover:enabled:text-surface-heading disabled:cursor-not-allowed disabled:opacity-40";

const PageArrow = ({ d }: { d: string }) => (
  <svg
    aria-hidden="true"
    className="h-3.5 w-3.5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
);

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export const ClanPagination = ({ page, totalPages, onChange }: PaginationProps) => (
  <div className="flex items-center gap-2">
    <button
      type="button"
      aria-label="이전 페이지"
      disabled={page <= 1}
      onClick={() => onChange(page - 1)}
      className={PAGE_BUTTON}
    >
      <PageArrow d="M15 18l-6-6 6-6" />
    </button>
    <span className="min-w-[44px] text-center text-[13px] tabular-nums text-surface-subtle">
      <b className="font-semibold text-surface-heading">{page}</b> / {totalPages}
    </span>
    <button
      type="button"
      aria-label="다음 페이지"
      disabled={page >= totalPages}
      onClick={() => onChange(page + 1)}
      className={PAGE_BUTTON}
    >
      <PageArrow d="M9 18l6-6-6-6" />
    </button>
  </div>
);

export const ClanErrorBanner = ({ message }: { message: string | null }) =>
  message ? (
    <div
      role="alert"
      className="flex items-center gap-2 rounded-xl border border-redLighten bg-redDarken px-4 py-3 text-sm text-redText"
    >
      <svg
        aria-hidden="true"
        className="h-4 w-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v4.5M12 16h.01" />
      </svg>
      {message}
    </div>
  ) : null;

export const ClanEmpty = ({ children }: { children: ReactNode }) => (
  <p className="py-12 text-center text-sm text-surface-muted">{children}</p>
);

const ROW_KEYS = Array.from({ length: 10 }, (_, i) => i);

interface ListSkeletonProps {
  rows?: number;
  /** 행 높이 클래스 */
  rowClass?: string;
  withAvatar?: boolean;
  label: string;
}

/** 목록 자리를 잡아 두는 스켈레톤. 행 높이를 실제 목록과 맞춰 불러온 뒤 화면이 튀지 않게 한다. */
export const ClanListSkeleton = ({
  rows = 6,
  rowClass = "h-[56px]",
  withAvatar = false,
  label,
}: ListSkeletonProps) => (
  <ul aria-busy="true" aria-label={label}>
    {ROW_KEYS.slice(0, rows).map((i) => (
      <li
        key={i}
        className={`flex items-center gap-3 border-t border-surface-rowLine px-6 first:border-t-0 ${rowClass}`}
      >
        {withAvatar && <SkeletonBar className="h-8 w-8 shrink-0 rounded-full" />}
        <SkeletonBar className="h-4 w-32" />
        <SkeletonBar className="h-3 w-10" />
        <SkeletonBar className="ml-auto h-7 w-16 rounded-lg" />
      </li>
    ))}
  </ul>
);

/** 버튼 안에 넣는 작은 진행 표시. 글자 색을 따른다. */
export const ButtonSpinner = () => (
  <span
    aria-hidden="true"
    className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
  />
);
