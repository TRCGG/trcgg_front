import { LanePos, POSITIONS, POSITION_LABELS } from "./h2hHelpers";
import LaneIcon from "./LaneIcon";

export type LaneTabValue = "ALL" | LanePos;

interface Props {
  value: LaneTabValue;
  onChange: (next: LaneTabValue) => void;
  /** 각 라인의 플레이 비중(%) — "전체"엔 표기하지 않음 */
  share: (lane: LanePos) => number;
}

const TABS: [LaneTabValue, string][] = [
  ["ALL", "전체"],
  ...POSITIONS.map((p): [LaneTabValue, string] => [p, POSITION_LABELS[p]]),
];

// 라인 탭 — 전체 / 탑 / 정글 / 미드 / 원딜 / 서폿. 칩을 늘어놓지 않고 한 틀로 묶는다.
const LaneTabs = ({ value, onChange, share }: Props) => (
  <div
    role="group"
    aria-label="라인"
    className="inline-flex max-w-full gap-0.5 overflow-x-auto rounded-lg border border-surface-cardBorder bg-surface-field p-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
  >
    {TABS.map(([v, label]) => {
      const active = value === v;
      const pct = v === "ALL" ? null : share(v);
      return (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          aria-pressed={active}
          className={`flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2 text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText ${
            active
              ? "bg-surface-hoverBg font-medium text-surface-heading"
              : "text-surface-muted hover:text-surface-heading"
          }`}
        >
          {v !== "ALL" && (
            <span className={active ? "" : "opacity-60"}>
              <LaneIcon position={v} size={14} />
            </span>
          )}
          {label}
          {pct != null && (
            <span
              className={`text-[11px] tabular-nums ${
                active ? "text-surface-accentText" : "text-surface-muted"
              }`}
            >
              {pct}%
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export default LaneTabs;
