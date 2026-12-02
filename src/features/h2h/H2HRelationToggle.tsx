import { H2HRelation } from "@/data/types/h2h";

interface Props {
  value: H2HRelation;
  onChange: (value: H2HRelation) => void;
  counts: { with: number; against: number };
}

const ITEMS: { k: H2HRelation; label: string }[] = [
  { k: "with", label: "함께한" },
  { k: "against", label: "맞붙은" },
];

const H2HRelationToggle = ({ value, onChange, counts }: Props) => (
  <div
    role="group"
    aria-label="관계 선택"
    className="inline-flex rounded-lg border border-surface-cardBorder bg-surface-field p-0.5"
  >
    {ITEMS.map((it) => {
      const active = value === it.k;
      return (
        <button
          key={it.k}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(it.k)}
          className={`flex h-8 items-center gap-1.5 rounded-md px-3.5 text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText ${
            active
              ? "bg-surface-hoverBg font-semibold text-surface-heading"
              : "text-surface-muted hover:text-surface-heading"
          }`}
        >
          {it.label}
          <span
            className={`text-xs tabular-nums ${active ? "text-surface-subtle" : "text-surface-muted"}`}
          >
            {counts[it.k]}
          </span>
        </button>
      );
    })}
  </div>
);

export default H2HRelationToggle;
