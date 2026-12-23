import { CompetitionStatus } from "@/data/types/competition";
import { COMPETITION_FILTERS } from "./competitionMeta";

interface Props {
  selected?: CompetitionStatus;
  onSelect: (status?: CompetitionStatus) => void;
  totalCount: number;
}

const CompetitionStatusFilter = ({ selected, onSelect, totalCount }: Props) => (
  <div className="flex flex-wrap items-center gap-2">
    <div
      role="group"
      aria-label="대회 상태"
      className="inline-flex rounded-lg border border-surface-cardBorder bg-surface-card p-1"
    >
      {COMPETITION_FILTERS.map((filter) => {
        const active = filter.status === selected;
        return (
          <button
            key={filter.label}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(filter.status)}
            className={`h-8 rounded-md px-3.5 text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText ${
              active
                ? "bg-surface-accentBg font-medium text-surface-heading"
                : "text-surface-muted hover:bg-surface-hoverBg hover:text-surface-heading"
            }`}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
    <span className="ml-auto text-[13px] text-surface-muted">
      총 <span className="tabular-nums text-surface-heading">{totalCount}</span>개
    </span>
  </div>
);

export default CompetitionStatusFilter;
