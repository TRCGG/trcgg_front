import SpriteImage from "@/components/ui/SpriteImage";
import { getChampionSprite } from "@/utils/spriteLoader";
import { getKdaColor, getWinRateColor } from "@/utils/statColors";
import { formatKda } from "@/utils/kda";

// RankItem 컴포넌트의 props 타입 정의
interface RankItemProps {
  rank: number;
  championName: string;
  championNameEng: string;
  kda: string;
  winRate: string;
  games: number;
}

const RankItem: React.FC<RankItemProps> = ({
  rank,
  championName,
  championNameEng,
  kda,
  winRate,
  games,
}) => {
  return (
    <div className="flex items-center gap-2.5 rounded-lg px-2 py-2 transition-colors hover:bg-surface-rowHover">
      {/* 순위 */}
      <div className="w-4 shrink-0 text-center text-xs font-semibold tabular-nums text-surface-muted">
        {rank}
      </div>

      {/* 챔피언 아이콘 40×40, radius 8, border */}
      <SpriteImage
        spriteData={getChampionSprite(championNameEng)}
        alt={championName}
        width={40}
        height={40}
        fallbackSrc={`https://ddragon.leagueoflegends.com/cdn/${process.env.NEXT_PUBLIC_DDRAGON_VERSION}/img/champion/${championNameEng}.png`}
        className="h-10 w-10 shrink-0 rounded-lg"
      />

      {/* 이름 + 판수 */}
      <div className="flex-1 min-w-0">
        <div className="truncate text-sm font-medium text-primary1">{championName}</div>
        <div className="text-[11px] tabular-nums text-surface-muted">{games}판</div>
      </div>

      {/* KDA */}
      <div className={`shrink-0 text-xs tabular-nums ${getKdaColor(kda)}`}>
        {formatKda(kda)} KDA
      </div>

      {/* 승률 */}
      <div
        className={`min-w-[48px] shrink-0 text-right text-sm font-semibold tabular-nums ${getWinRateColor(winRate)}`}
      >
        {winRate}%
      </div>
    </div>
  );
};

export default RankItem;
