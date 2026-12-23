import Image, { StaticImageData } from "next/image";
import Link from "next/link";
import LaneTopLogo from "@/assets/images/lane-top.png";
import LaneJungleLogo from "@/assets/images/lane-jungle.png";
import LaneMidLogo from "@/assets/images/lane-mid.png";
import LaneSupportLogo from "@/assets/images/lane-support.png";
import LaneBottomLogo from "@/assets/images/lane-bottom.png";
import { getKdaColor, getWinRateColor } from "@/utils/statColors";
import { formatKda } from "@/utils/kda";
import { RANK_ROW } from "./StatRankTable";

interface Props {
  rank: number;
  position?: "TOP" | "JUG" | "MID" | "ADC" | "SUP";
  riotName: string;
  riotNameTag: string;
  totalGames: number;
  wins: number;
  losses: number;
  kda: string;
  winRate: string;
  className?: string;
}

const laneImageMap: Record<string, StaticImageData> = {
  MID: LaneMidLogo,
  TOP: LaneTopLogo,
  JUG: LaneJungleLogo,
  ADC: LaneBottomLogo,
  SUP: LaneSupportLogo,
};

const formatNumber = (num: number): string => {
  return num.toLocaleString("ko-KR");
};

const UserRankItem = ({
  rank,
  position,
  riotName,
  riotNameTag,
  totalGames,
  wins,
  losses,
  kda,
  winRate,
  className,
}: Props) => {
  return (
    <div
      className={`${RANK_ROW} h-[60px] border-t border-surface-rowLine transition-colors first:border-t-0 hover:bg-surface-rowHover ${
        className || ""
      }`}
    >
      {/* 순위 (균일 — 1위 강조 없음) */}
      <div className="w-5 shrink-0 text-center text-[13px] font-semibold tabular-nums text-surface-muted">
        {rank}
      </div>

      {/* 라인 아이콘 36×36 — 전체(라인 없음)에서도 자리를 유지해 행 높이를 일정하게 */}
      <div className="shrink-0 w-8 sm:w-9 h-9 flex items-center justify-center">
        {position && (
          <Image
            src={laneImageMap[position] || LaneMidLogo}
            alt={position}
            width={28}
            height={28}
            className="h-7 w-7 object-contain opacity-90"
          />
        )}
      </div>

      {/* 닉네임 */}
      <div className="flex-1 min-w-0 relative group">
        <Link
          href={`/summoners/${encodeURIComponent(riotName)}/${encodeURIComponent(riotNameTag)}`}
          passHref
        >
          {/* 크롤러가 소환사 페이지를 따라가도록 실제 <a href>로 둔다. href는 passHref가 주입한다 */}
          {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
          <a className="block w-full truncate text-left text-sm font-medium text-primary1 transition-colors hover:text-surface-heading hover:underline hover:underline-offset-4">
            {riotName}
          </a>
        </Link>
        <div className="absolute bottom-full left-0 z-10 mb-2 hidden whitespace-nowrap px-3 py-1.5 text-[13px] group-hover:block rounded-lg border border-surface-toastBorder bg-surface-toast text-primary1 shadow-[0_8px_24px_theme(colors.black/0.45)]">
          <span>{riotName}</span>
          <span className="text-surface-muted"> #{riotNameTag}</span>
          <div
            aria-hidden="true"
            className="absolute left-4 top-full -mt-[5px] h-2.5 w-2.5 rotate-45 border-b border-r border-surface-toastBorder bg-surface-toast"
          />
        </div>
      </div>

      {/* KDA */}
      <div className="shrink-0 w-12 sm:w-16 text-center">
        <div className={`text-sm font-semibold tabular-nums ${getKdaColor(kda)}`}>
          {formatKda(kda)}
        </div>
      </div>

      {/* 전적 (n전 n승 n패) */}
      <div className="shrink-0 w-[92px] sm:w-40 text-center text-[11px] sm:text-[13px] text-surface-muted tabular-nums whitespace-nowrap overflow-hidden">
        {formatNumber(totalGames)}전 {formatNumber(wins)}승 {formatNumber(losses)}패
      </div>

      {/* 승률 pill */}
      <div className="shrink-0 w-14 sm:w-16 flex justify-center">
        <span
          className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[13px] font-semibold tabular-nums ${getWinRateColor(
            winRate
          )} ${parseFloat(winRate) > 50 ? "bg-yellow/10" : "bg-primary2/10"}`}
        >
          {winRate}%
        </span>
      </div>
    </div>
  );
};

export default UserRankItem;
