import Link from "next/link";
import LoadError from "@/components/ui/LoadError";
import { Fragment } from "react";
import ChampIcon from "@/features/h2h/ChampIcon";
import { LeaderboardChampion } from "@/data/types/leaderboard";

export interface LeaderboardRow {
  key: string;
  players?: { riotName: string; riotNameTag: string }[];
  champions?: LeaderboardChampion[];
  sub: string;
  value: string;
  valueClass: string;
}

interface Props {
  title: string;
  rows: LeaderboardRow[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

const summonerHref = (riotName: string, riotNameTag: string) =>
  `/summoners/${encodeURIComponent(riotName)}/${encodeURIComponent(riotNameTag)}`;

const RowTitle = ({ row, highlighted }: { row: LeaderboardRow; highlighted: boolean }) => {
  if (row.players) {
    return (
      <div className="flex items-center gap-1 min-w-0 overflow-hidden whitespace-nowrap">
        {row.players.map((player, i) => (
          <Fragment key={`${player.riotName}#${player.riotNameTag}`}>
            {i > 0 && <span className="shrink-0 text-xs text-primary3">+</span>}
            <Link
              href={summonerHref(player.riotName, player.riotNameTag)}
              title={`${player.riotName}#${player.riotNameTag} 전적 보기`}
              className={`relative min-w-0 truncate text-sm transition-colors hover:text-blueText ${
                highlighted ? "font-medium text-surface-heading" : "text-primary1"
              }`}
            >
              {player.riotName}
            </Link>
          </Fragment>
        ))}
      </div>
    );
  }
  return (
    <span className="text-sm text-leaderboard-champName truncate">
      {row.champions?.map((c) => c.champName).join(" + ")}
    </span>
  );
};

const LeaderboardCard = ({ title, rows, isLoading, isError, onRetry }: Props) => {
  const body = (() => {
    if (isLoading) {
      return Array.from({ length: 5 }, (_, i) => (
        <div
          key={i}
          className="my-0.5 min-h-[46px] animate-pulse rounded-lg bg-white/[0.04] motion-reduce:animate-none"
        />
      ));
    }
    if (isError) {
      return <LoadError message="순위를 불러오지 못했어요" onRetry={onRetry} />;
    }
    if (rows.length === 0) {
      return (
        <div className="flex flex-1 items-center justify-center py-8">
          <p className="text-xs text-surface-muted">기록이 없어요</p>
        </div>
      );
    }
    const rowList = rows.map((row, i) => (
      <div
        key={row.key}
        className="relative flex min-h-[46px] items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-surface-rowHover"
      >
        {row.players?.length === 1 && (
          // 행 전체를 누를 수 있게 덮는다. 같은 곳으로 가는 이름 링크가 있어 탭 순서·스크린리더에서는 뺀다.
          <Link
            href={summonerHref(row.players[0].riotName, row.players[0].riotNameTag)}
            aria-hidden="true"
            tabIndex={-1}
            className="absolute inset-0 rounded-lg"
          >
            <span className="sr-only">{row.players[0].riotName} 전적 보기</span>
          </Link>
        )}
        <span
          className={`w-5 shrink-0 text-center text-[13px] font-semibold tabular-nums ${
            i < 3 ? "text-surface-heading" : "text-surface-muted"
          }`}
        >
          {i + 1}
        </span>
        {row.champions && (
          <div className="flex gap-0.5 shrink-0">
            {row.champions.map((c) => (
              <div
                key={c.champNameEng}
                title={c.champName}
                className="bg-leaderboard-iconBg rounded"
              >
                <ChampIcon en={c.champNameEng} size={30} rounded={4} />
              </div>
            ))}
          </div>
        )}
        <div className="flex-1 min-w-0 flex flex-col gap-0.5">
          <RowTitle row={row} highlighted={i < 3} />
          {row.sub && <span className="truncate text-xs text-surface-muted">{row.sub}</span>}
        </div>
        <span
          className={`shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums ${row.valueClass}`}
        >
          {row.value}
        </span>
      </div>
    ));
    return (
      <>
        {rowList}
        {rows.length < 3 && (
          <div className="flex flex-1 items-center justify-center py-4">
            <p className="text-xs text-surface-muted">기록이 아직 적어요</p>
          </div>
        )}
      </>
    );
  })();

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-surface-cardBorder bg-surface-card">
      <div className="flex items-center gap-1.5 border-b border-surface-rowLine px-4 pb-3 pt-3.5">
        <h3 className="whitespace-nowrap text-[15px] font-semibold text-surface-heading">
          {title}
        </h3>
      </div>
      <div className="flex flex-1 flex-col px-2 pt-1.5 pb-2">{body}</div>
    </div>
  );
};

export default LeaderboardCard;
