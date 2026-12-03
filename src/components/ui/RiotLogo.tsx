interface Props {
  size?: number;
  className?: string;
}

const RiotLogo = ({ size = 12, className = "fill-surface-riotRed" }: Props) => (
  <svg
    role="img"
    aria-label="Riot Games"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={`shrink-0 ${className}`}
  >
    <path d="M13.458.86 0 7.093l3.353 12.761 2.552-.313-.701-8.024.838-.373 1.447 8.202 4.361-.535-.775-8.857.83-.37 1.591 9.025 4.412-.542-.849-9.708.84-.374 1.74 9.87L24 17.318V3.5Zm.316 19.356.222 1.256L24 23.14v-4.18l-10.22 1.256Z" />
  </svg>
);

/** 알약 안에 넣는 빨간 원형 라이엇 배지 */
export const RiotCircleBadge = () => (
  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-surface-riotRed">
    {/* 로고의 무게중심이 오른쪽 위로 치우쳐 있어, 원 안에서는 왼쪽 아래로 옮겨야 가운데로 보인다. */}
    <RiotLogo
      size={12}
      className="-translate-x-[0.6px] translate-y-[0.4px] fill-surface-riotOffWhite"
    />
  </span>
);

export default RiotLogo;
