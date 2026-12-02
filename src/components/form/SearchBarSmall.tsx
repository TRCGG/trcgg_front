interface SearchProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  onFocus: () => void;
  placeholder?: string;
}

const SearchBarSmall = ({ value, onChange, onSearch, onFocus, placeholder }: SearchProps) => (
  <div className="flex h-10 w-full items-center gap-2 rounded-lg border border-surface-chipBorder bg-surface-field pl-3 pr-1 transition-colors focus-within:border-surface-accentBorder">
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="소환사 검색"
      autoComplete="off"
      className="min-w-0 flex-1 border-none bg-transparent text-sm text-surface-heading outline-none placeholder:text-surface-muted"
      placeholder={placeholder || ""}
      onKeyDown={(e) => e.key === "Enter" && onSearch()}
      onFocus={onFocus}
    />
    <button
      type="button"
      aria-label="검색"
      onClick={onSearch}
      className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-surface-muted transition-colors hover:bg-surface-hoverBg hover:text-surface-heading"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
    </button>
  </div>
);

export default SearchBarSmall;
