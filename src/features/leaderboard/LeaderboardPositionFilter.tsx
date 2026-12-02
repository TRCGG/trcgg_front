import Image, { StaticImageData } from "next/image";
import LaneTopLogo from "@/assets/images/lane-top.png";
import LaneJungleLogo from "@/assets/images/lane-jungle.png";
import LaneMidLogo from "@/assets/images/lane-mid.png";
import LaneSupportLogo from "@/assets/images/lane-support.png";
import LaneBottomLogo from "@/assets/images/lane-bottom.png";
import { Position } from "@/services/statistics";

export const LANE_ICONS: Record<Exclude<Position, "ALL">, StaticImageData> = {
  TOP: LaneTopLogo,
  JUG: LaneJungleLogo,
  MID: LaneMidLogo,
  ADC: LaneBottomLogo,
  SUP: LaneSupportLogo,
};

const POSITIONS: { value: Position; label: string }[] = [
  { value: "ALL", label: "전체" },
  { value: "TOP", label: "탑" },
  { value: "JUG", label: "정글" },
  { value: "MID", label: "미드" },
  { value: "ADC", label: "원딜" },
  { value: "SUP", label: "서폿" },
];

interface Props {
  selected: Position;
  onSelect: (position: Position) => void;
}

const LeaderboardPositionFilter = ({ selected, onSelect }: Props) => (
  <div
    role="group"
    aria-label="포지션"
    className="inline-flex gap-0.5 rounded-lg border border-surface-cardBorder bg-surface-card p-1"
  >
    {POSITIONS.map(({ value, label }) => {
      const isSelected = selected === value;
      return (
        <button
          key={value}
          type="button"
          title={label}
          aria-pressed={isSelected}
          onClick={() => onSelect(value)}
          className={`flex h-8 min-w-[36px] items-center justify-center rounded-md px-2.5 text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText ${
            isSelected
              ? "bg-surface-accentBg font-medium text-surface-heading"
              : "text-surface-muted hover:bg-surface-hoverBg hover:text-surface-heading"
          }`}
        >
          {value === "ALL" ? (
            label
          ) : (
            <span className={`flex transition-opacity ${isSelected ? "" : "opacity-60"}`}>
              <Image src={LANE_ICONS[value]} alt={label} width={16} height={16} />
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export default LeaderboardPositionFilter;
