import SpriteImage from "@/components/ui/SpriteImage";
import Tooltip from "@/components/ui/Tooltip";
import { getChampionSprite } from "@/utils/spriteLoader";
import { getKdaColor, getWinRateColor } from "@/utils/statColors";
import { MostPickStats } from "@/data/types/record";
import { formatKda } from "@/utils/kda";

// 행과 열 제목이 같은 칸 폭을 써야 값이 제목 아래 정확히 놓인다. 모바일은 막대·열 제목 없이 줄인다.
export const CHAMPION_ROW_GRID =
  "grid grid-cols-[16px_minmax(0,1fr)_auto_44px] items-center gap-x-3 px-2 sm:grid-cols-[24px_minmax(160px,1.3fr)_minmax(52px,0.5fr)_minmax(200px,2.8fr)_minmax(72px,0.7fr)_minmax(56px,0.6fr)] sm:gap-x-4 sm:px-3";

interface Props {
  rank: number;
  data: MostPickStats;
}

const UserChampionRow = ({ rank, data }: Props) => {
  const { champName, champNameEng, totalCount, win, lose, winRate, kda } = data;
  const winPct = totalCount > 0 ? (win / totalCount) * 100 : 0;

  return (
    <div
      className={`${CHAMPION_ROW_GRID} rounded-lg py-2 transition-colors hover:bg-surface-rowHover`}
    >
      <div className="text-center text-xs font-semibold tabular-nums text-surface-muted">
        {rank}
      </div>

      <div className="flex min-w-0 items-center gap-3">
        <Tooltip content={champName} compact className="shrink-0">
          <SpriteImage
            spriteData={getChampionSprite(champNameEng)}
            alt={champName}
            width={40}
            height={40}
            fallbackSrc={`https://ddragon.leagueoflegends.com/cdn/${process.env.NEXT_PUBLIC_DDRAGON_VERSION}/img/champion/${champNameEng}.png`}
            className="h-10 w-10 rounded-lg"
          />
        </Tooltip>
        <div className="min-w-0">
          <div className="truncate text-sm font-medium text-primary1">{champName}</div>
          <div className="text-[11.5px] tabular-nums text-surface-muted sm:hidden">
            {totalCount}판 · {win}승 {lose}패
          </div>
        </div>
      </div>

      <div className="hidden text-center text-sm tabular-nums text-primary1 sm:block">
        {totalCount}
      </div>

      {/* 진 비율이 크게 읽히지 않도록 바탕은 회색, 이긴 비율만 칠한다. */}
      <div className="hidden min-w-0 sm:block">
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-chip">
          <div className="h-full rounded-full bg-teamWin" style={{ width: `${winPct}%` }} />
        </div>
        <div className="mt-1.5 text-[11.5px] tabular-nums text-surface-muted">
          {win}승 {lose}패
        </div>
      </div>

      <div
        className={`whitespace-nowrap text-right text-xs tabular-nums sm:text-center sm:text-[13px] ${getKdaColor(kda)}`}
      >
        {formatKda(kda)}
        <span className="sm:hidden"> KDA</span>
      </div>

      <div
        className={`text-right text-sm font-semibold tabular-nums sm:text-center ${getWinRateColor(winRate)}`}
      >
        {winRate}%
      </div>
    </div>
  );
};

export default UserChampionRow;
