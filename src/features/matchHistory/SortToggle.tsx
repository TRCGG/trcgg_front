export type SortOrder = "asc" | "desc";

interface Props<T extends string> {
  label: string;
  options: { type: T; label: string }[];
  sortType: T;
  sortOrder: SortOrder;
  onSort: (type: T) => void;
}

/** 카드 제목 줄에 두는 정렬 세그먼트. 같은 기준을 다시 누르면 방향이 바뀐다. */
const SortToggle = <T extends string>({
  label,
  options,
  sortType,
  sortOrder,
  onSort,
}: Props<T>) => (
  <div
    role="group"
    aria-label={label}
    className="flex rounded-lg border border-surface-cardBorder bg-surface-field p-0.5"
  >
    {options.map((option) => {
      const active = sortType === option.type;
      return (
        <button
          key={option.type}
          type="button"
          aria-pressed={active}
          onClick={() => onSort(option.type)}
          className={`flex h-6 items-center gap-0.5 whitespace-nowrap rounded-md px-2.5 text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText ${
            active
              ? "bg-surface-hoverBg text-surface-heading"
              : "text-surface-muted hover:text-surface-heading"
          }`}
        >
          {option.label}
          {active && (
            <svg
              aria-label={sortOrder === "desc" ? "내림차순" : "오름차순"}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`h-3 w-3 ${sortOrder === "asc" ? "rotate-180" : ""}`}
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          )}
        </button>
      );
    })}
  </div>
);

export default SortToggle;
