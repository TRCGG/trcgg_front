import { LanePos, POSITION_LABELS, v2WinRateColor } from "./h2hHelpers";
import LaneIcon from "./LaneIcon";

interface Props {
  label: string;
  myLane: LanePos;
  oppoLane: LanePos;
  count: number;
  wins: number;
  separator?: string;
}

const H2HTopLanePairCard = ({ label, myLane, oppoLane, count, wins, separator = "vs" }: Props) => {
  const losses = count - wins;
  const wr = Math.round((wins / count) * 100);
  return (
    <div className="grid grid-cols-[1fr_auto_auto] items-center gap-3.5 rounded-lg border border-l-[3px] border-surface-rowLine border-l-blueText bg-[linear-gradient(90deg,theme(colors.blueText/0.12),theme(colors.surface.rowHover)_70%)] px-4 py-[11px]">
      <div className="flex items-center gap-2 min-w-0 flex-wrap">
        <span className="whitespace-nowrap text-xs font-semibold text-blueText">{label}</span>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-[5px]">
            <LaneIcon position={myLane} size={22} />
            <span className="text-sm font-semibold text-surface-heading">
              {POSITION_LABELS[myLane]}
            </span>
          </div>
          <span className="text-[13px] font-bold text-surface-muted">{separator}</span>
          <div className="flex items-center gap-[5px]">
            <LaneIcon position={oppoLane} size={22} />
            <span className="text-sm font-semibold text-surface-heading">
              {POSITION_LABELS[oppoLane]}
            </span>
          </div>
        </div>
      </div>
      <div className="text-right text-[13px] tabular-nums text-surface-muted">
        {count}전 <b className="text-teamWin">{wins}</b>승 <b className="text-redText">{losses}</b>
        패
      </div>
      <div
        className="text-lg font-bold min-w-[44px] text-right tabular-nums"
        style={{ color: v2WinRateColor(wr) }}
      >
        {wr}%
      </div>
    </div>
  );
};

export default H2HTopLanePairCard;
