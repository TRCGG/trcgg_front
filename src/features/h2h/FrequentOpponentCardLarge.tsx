import { FrequentOpponent } from "@/data/types/h2h";
import { formatAgo, v2WinRateColor } from "./h2hHelpers";
import LaneIcon from "./LaneIcon";

interface Props {
  opponent: FrequentOpponent;
  onSelect: (opponent: { riotName: string; riotNameTag?: string }) => void;
}

const FrequentOpponentCardLarge = ({ opponent, onSelect }: Props) => {
  const wr = Math.round(opponent.winRate);
  return (
    <button
      type="button"
      onClick={() => onSelect({ riotName: opponent.riotName, riotNameTag: opponent.riotNameTag })}
      className="group flex w-full cursor-pointer items-center gap-3 rounded-lg border border-surface-rowLine bg-surface-rowHover p-3 text-left transition-colors hover:border-surface-hoverBorder hover:bg-surface-hoverBg focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText"
    >
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-surface-chipBorder bg-surface-chip text-base font-bold text-surface-subtle">
        {opponent.riotName.slice(0, 1)}
        <div className="absolute -bottom-1 -right-1 flex h-[18px] w-[18px] items-center justify-center rounded-full border border-surface-chipBorder bg-surface-card">
          <LaneIcon position={opponent.mainLane} size={12} />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="truncate text-sm font-medium text-surface-heading">
          {opponent.riotName}
          <span className="ml-1 font-normal text-surface-muted">#{opponent.riotNameTag}</span>
        </div>
        <div className="mt-1 flex gap-2 text-xs text-surface-muted">
          <span>
            <b className="font-semibold text-primary1">{opponent.matchups}</b>판
          </span>
          <span className="w-px bg-surface-rowLine" />
          <span style={{ color: v2WinRateColor(wr) }}>승률 {wr}%</span>
          <span className="w-px bg-surface-rowLine" />
          <span>{formatAgo(opponent.lastPlayedDate)}</span>
        </div>
      </div>
      <svg
        className="shrink-0 stroke-surface-muted transition-colors group-hover:stroke-surface-heading"
        width={16}
        height={16}
        viewBox="0 0 24 24"
        fill="none"
        strokeWidth={2}
      >
        <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
};

export default FrequentOpponentCardLarge;
