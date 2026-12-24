import Image, { StaticImageData } from "next/image";
import LaneTopLogo from "@/assets/images/lane-top.png";
import LaneJungleLogo from "@/assets/images/lane-jungle.png";
import LaneMidLogo from "@/assets/images/lane-mid.png";
import LaneSupportLogo from "@/assets/images/lane-support.png";
import LaneBottomLogo from "@/assets/images/lane-bottom.png";
import { Position } from "@/services/statistics";

interface Props {
  selectedPosition: Position;
  onSelectPosition: (position: Position) => void;
  className?: string;
  /** 각 라인의 플레이 비중(%) — "전체"엔 표기하지 않음. 미주입 시 % 숨김 */
  share?: (position: Position) => number;
  /**
   * 선택할 수 없는 라인 판별 — 기록이 없어 눌러도 볼 것이 없는 경우.
   * "전체"와 현재 선택된 라인은 이 값과 무관하게 항상 활성이다.
   * 선택된 라인까지 비활성이 되면 고장난 것처럼 보이기 때문.
   */
  isDisabled?: (position: Position) => boolean;
  /** 640px 미만에서 라인 이름을 빼고 아이콘 아래 비중만 적어 한 줄에 다 보이게 한다 */
  iconOnlyOnMobile?: boolean;
  /** 비중을 적지 않는 화면에서 640px 미만 높이를 옆의 PeriodFilter(42px)와 맞춘다 */
  compactOnMobile?: boolean;
}

const positions: Array<{ label: string; value: Position; icon: StaticImageData | null }> = [
  { label: "전체", value: "ALL", icon: null },
  { label: "탑", value: "TOP", icon: LaneTopLogo },
  { label: "정글", value: "JUG", icon: LaneJungleLogo },
  { label: "미드", value: "MID", icon: LaneMidLogo },
  { label: "원딜", value: "ADC", icon: LaneBottomLogo },
  { label: "서폿", value: "SUP", icon: LaneSupportLogo },
];

const PositionFilter = ({
  selectedPosition,
  onSelectPosition,
  className,
  share,
  isDisabled,
  iconOnlyOnMobile = false,
  compactOnMobile = false,
}: Props) => {
  return (
    <div
      role="group"
      aria-label="포지션"
      className={`inline-flex max-w-full gap-0.5 overflow-x-auto rounded-lg border border-surface-cardBorder bg-surface-card p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
        iconOnlyOnMobile ? "max-sm:flex max-sm:w-full" : ""
      } ${className || ""}`}
    >
      {positions.map((position) => {
        const isSelected = selectedPosition === position.value;
        const pct = share && position.value !== "ALL" ? share(position.value) : null;
        const disabled =
          !isSelected && position.value !== "ALL" && isDisabled?.(position.value) === true;
        const stateClass = isSelected
          ? "bg-surface-accentBg font-medium text-surface-heading"
          : "text-surface-muted hover:enabled:bg-surface-hoverBg hover:enabled:text-surface-heading";
        return (
          <button
            key={position.value}
            type="button"
            aria-pressed={isSelected}
            disabled={disabled}
            title={disabled ? `${position.label} 기록이 없습니다` : undefined}
            aria-label={position.icon && iconOnlyOnMobile ? position.label : undefined}
            onClick={() => onSelectPosition(position.value)}
            className={`flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-[13px] ${
              iconOnlyOnMobile
                ? "max-sm:min-w-0 max-sm:flex-1 max-sm:flex-col max-sm:justify-center max-sm:gap-0.5 max-sm:px-0"
                : ""
            } ${iconOnlyOnMobile && !compactOnMobile ? "max-sm:h-11" : ""} transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText disabled:cursor-not-allowed disabled:opacity-35 ${stateClass}`}
          >
            {position.icon && (
              <Image
                src={position.icon}
                alt=""
                width={16}
                height={16}
                className={`h-4 w-4 object-contain transition-opacity ${
                  isSelected ? "opacity-100" : "opacity-60"
                }`}
              />
            )}
            {position.icon && iconOnlyOnMobile ? (
              <span className="max-sm:hidden">{position.label}</span>
            ) : (
              position.label
            )}
            {pct != null && (
              <span
                className={`text-[11px] tabular-nums ${iconOnlyOnMobile ? "max-sm:text-[11px] max-sm:leading-none" : ""} ${
                  isSelected ? "text-surface-accentText" : "text-surface-muted"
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
};

export default PositionFilter;
