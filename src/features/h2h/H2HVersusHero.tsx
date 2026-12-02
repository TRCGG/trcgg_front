import { H2HProfile, H2HRelation } from "@/data/types/h2h";
import colors from "@/styles/colors";
import { withAlpha } from "@/utils/color";
import LaneIcon from "./LaneIcon";

interface Props {
  me: H2HProfile;
  oppo: H2HProfile;
  relation: H2HRelation;
}

interface SideProps {
  p: H2HProfile;
  align: "left" | "right";
}

const Side = ({ p, align }: SideProps) => {
  const isLeft = align === "left";
  return (
    <div
      className={`flex flex-1 min-w-0 items-center gap-2 sm:gap-4 ${
        isLeft ? "flex-row" : "flex-row-reverse"
      }`}
    >
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-visible rounded-xl border border-surface-chipBorder bg-surface-chip sm:h-16 sm:w-16">
        <span className="text-lg font-bold text-surface-subtle sm:text-[22px]">
          {p.riotName.slice(0, 1)}
        </span>
        <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-surface-chipBorder bg-surface-card sm:h-6 sm:w-6">
          <LaneIcon position={p.mostLane} size={14} />
        </div>
      </div>
      <div className={`min-w-0 ${isLeft ? "text-left" : "text-right"}`}>
        <div
          className="truncate text-sm font-bold text-surface-heading sm:text-lg"
          title={`${p.riotName}#${p.riotNameTag}`}
        >
          {p.riotName}
          <span className="ml-1 font-normal text-surface-muted">#{p.riotNameTag}</span>
        </div>
        <div
          className={`mt-1 flex text-surface-muted flex-wrap items-center gap-1.5 text-[11px] sm:gap-2 sm:text-xs ${
            isLeft ? "flex-row" : "flex-row-reverse"
          }`}
        >
          <span className="whitespace-nowrap">내전 승률 {p.seasonWR ?? "-"}%</span>
        </div>
      </div>
    </div>
  );
};

const H2HVersusHero = ({ me, oppo, relation }: Props) => {
  const verbCfg =
    relation === "with"
      ? { label: "WITH", color: colors.blueText, bg: colors.surface.accentBg }
      : { label: "VS", color: colors.redText, bg: withAlpha(colors.redText, 0.1) };

  return (
    <div className="flex items-center gap-2 rounded-xl border border-surface-cardBorder bg-surface-card px-3 py-4 sm:gap-6 sm:px-6 sm:py-5">
      <Side p={me} align="left" />
      <div
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-sm font-bold sm:h-20 sm:w-20 sm:text-lg tracking-[0.04em]"
        style={{
          background: verbCfg.bg,
          border: `2px solid ${verbCfg.color}`,
          color: verbCfg.color,
        }}
      >
        {verbCfg.label}
      </div>
      <Side p={oppo} align="right" />
    </div>
  );
};

export default H2HVersusHero;
