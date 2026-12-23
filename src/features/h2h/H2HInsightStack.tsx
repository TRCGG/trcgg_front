import { H2HAgainst } from "@/data/types/h2h";
import colors from "@/styles/colors";
import { withAlpha } from "@/utils/color";
import useChampionKoNames from "@/hooks/useChampionKoNames";
import { BuiltInsight, InsightKind, buildInsights } from "./h2hHelpers";
import SectionCard from "./SectionCard";

const ICON_PATHS: Record<InsightKind | "info", string[]> = {
  best: ["M3 17l6-6 4 4 8-8", "M15 7h6v6"],
  worst: ["M3 7l6 6 4-4 8 8", "M15 17h6v-6"],
  lane: [
    "M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z",
    "M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  ],
  counter: ["M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"],
  info: ["M12 8h.01", "M11 12h1v5h1"],
};

const KIND_CFG: Record<InsightKind | "info", { color: string; bg: string }> = {
  best: { color: colors.neonGreen, bg: withAlpha(colors.neonGreen, 0.06) },
  worst: { color: colors.redText, bg: withAlpha(colors.redText, 0.06) },
  lane: { color: colors.blueText, bg: withAlpha(colors.blueText, 0.06) },
  counter: { color: colors.yellow, bg: withAlpha(colors.yellow, 0.06) },
  info: { color: colors.primary1, bg: colors.surface.rowHover },
};

const InsightIcon = ({ kind }: { kind: InsightKind | "info" }) => (
  <svg
    aria-hidden="true"
    width={14}
    height={14}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {ICON_PATHS[kind].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
);

interface CardProps {
  insight: BuiltInsight;
}

const H2HInsightCard = ({ insight }: CardProps) => {
  const kind = insight.kind in KIND_CFG ? insight.kind : "info";
  const cfg = KIND_CFG[kind];
  return (
    <div
      className="flex items-start gap-2.5 rounded-lg border border-surface-rowLine px-3 py-2.5"
      style={{ background: cfg.bg, borderLeft: `3px solid ${cfg.color}` }}
    >
      <div
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
        style={{ color: cfg.color, background: withAlpha(cfg.color, 0.14) }}
      >
        <InsightIcon kind={kind} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs text-surface-muted">{insight.title}</div>
        <div className="mt-0.5 text-sm text-primary1">{insight.body}</div>
        <div className="text-xs mt-0.5 font-bold tabular-nums" style={{ color: cfg.color }}>
          {insight.stat}
        </div>
      </div>
    </div>
  );
};

interface Props {
  against: H2HAgainst;
}

const H2HInsightStack = ({ against }: Props) => {
  const koName = useChampionKoNames();
  const insights = buildInsights(against, koName);
  return (
    <SectionCard title="인사이트" subtitle="챔피언·라인·상대별 집계 요약">
      <div className="p-3 flex flex-col gap-2">
        {insights.length > 0 ? (
          insights.map((ins, i) => (
            // eslint-disable-next-line react/no-array-index-key
            <H2HInsightCard key={i} insight={ins} />
          ))
        ) : (
          <div className="p-6 text-center text-[13px] text-surface-muted">
            아직 인사이트가 없어요
          </div>
        )}
      </div>
    </SectionCard>
  );
};

export default H2HInsightStack;
