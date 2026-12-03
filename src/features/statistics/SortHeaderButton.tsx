export type SortBy = "totalGames" | "winRate" | "kda";
export type SortOrder = "asc" | "desc";

interface Props {
  column: SortBy;
  label: string;
  sortBy: SortBy;
  sortOrder: SortOrder;
  onSort: (column: SortBy) => void;
  className: string;
}

/** 순위표 열 제목. 누르면 그 열로 정렬하고, 다시 누르면 방향을 바꾼다. */
const SortHeaderButton = ({ column, label, sortBy, sortOrder, onSort, className }: Props) => {
  const active = sortBy === column;
  let direction = "";
  if (active) direction = sortOrder === "asc" ? " (오름차순)" : " (내림차순)";
  return (
    <div className={`shrink-0 ${className}`}>
      <button
        type="button"
        onClick={() => onSort(column)}
        aria-label={`${label} 기준 정렬${direction}`}
        className={`inline-flex h-7 w-full items-center justify-center gap-0.5 rounded-md text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText ${
          active
            ? "font-semibold text-surface-heading"
            : "text-surface-muted hover:text-surface-heading"
        }`}
      >
        {label}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`h-3 w-3 transition-transform ${active ? "" : "opacity-0"} ${
            active && sortOrder === "asc" ? "rotate-180" : ""
          }`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
    </div>
  );
};

export default SortHeaderButton;
