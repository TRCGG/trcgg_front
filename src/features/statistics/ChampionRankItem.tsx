import Image, { StaticImageData } from "next/image";
import LaneTopLogo from "@/assets/images/lane-top.png";
import LaneJungleLogo from "@/assets/images/lane-jungle.png";
import LaneMidLogo from "@/assets/images/lane-mid.png";
import LaneSupportLogo from "@/assets/images/lane-support.png";
import LaneBottomLogo from "@/assets/images/lane-bottom.png";
import SpriteImage from "@/components/ui/SpriteImage";
import { getChampionSprite } from "@/utils/spriteLoader";
import { getKdaColor, getWinRateColor } from "@/utils/statColors";
import { formatKda } from "@/utils/kda";
import { RANK_ROW } from "./StatRankTable";

interface Props {
  rank: number;
  championName: string;
  championNameEng: string;
  position: "TOP" | "JUG" | "MID" | "ADC" | "SUP";
  winRate: string;
  kda: string;
  gameCount: number;
  tier?: 1 | 5;
  isPopular?: boolean;
  className?: string;
}

const laneImageMap: Record<string, StaticImageData> = {
  MID: LaneMidLogo,
  TOP: LaneTopLogo,
  JUG: LaneJungleLogo,
  ADC: LaneBottomLogo,
  SUP: LaneSupportLogo,
};

const ChampionRankItem = ({
  rank,
  championName,
  championNameEng,
  position,
  winRate,
  kda,
  gameCount,
  tier,
  isPopular,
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

      {/* 챔피언 아이콘 + 티어 배지(👍 / 💩) */}
      <div className="relative h-10 w-10 shrink-0 sm:h-11 sm:w-11">
        <SpriteImage
          spriteData={getChampionSprite(championNameEng)}
          alt={championName}
          width={44}
          height={44}
          fallbackSrc={`https://ddragon.leagueoflegends.com/cdn/${process.env.NEXT_PUBLIC_DDRAGON_VERSION}/img/champion/${championNameEng}.png`}
          className="h-full w-full rounded-lg"
        />
        {tier && (
          <span
            title={tier === 1 ? "1티어" : "5티어"}
            aria-label={tier === 1 ? "1티어" : "5티어"}
            className="absolute -bottom-1.5 -right-1.5 grid h-5 w-5 place-items-center rounded-full border border-surface-cardBorder bg-surface-card text-xs leading-none"
          >
            {tier === 1 ? "👍" : "💩"}
          </span>
        )}
      </div>

      {/* 챔피언 이름 + 인기 배지 */}
      <div className="flex-1 min-w-0 flex items-center gap-2">
        <p className="truncate text-sm font-medium text-primary1">{championName}</p>
        {isPopular && (
          <span className="inline-flex h-[18px] shrink-0 items-center rounded bg-redPopular/15 px-1.5 text-[10px] font-semibold leading-none text-redPopular">
            인기
          </span>
        )}
      </div>

      {/* 라인 아이콘 */}
      <div className="shrink-0 w-8 sm:w-9 h-9 flex items-center justify-center">
        <Image
          src={laneImageMap[position] || LaneMidLogo}
          alt={position}
          width={28}
          height={28}
          className="h-7 w-7 object-contain opacity-90"
        />
      </div>

      {/* KDA */}
      <div className="shrink-0 w-12 sm:w-16 text-center">
        <div className={`text-sm font-semibold tabular-nums ${getKdaColor(kda)}`}>
          {formatKda(kda)}
        </div>
      </div>

      {/* 판수 */}
      <div className="shrink-0 w-12 sm:w-16 text-center">
        <div className="text-sm tabular-nums text-primary1">{gameCount}</div>
      </div>

      {/* 승률 */}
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

export default ChampionRankItem;
