import Image, { StaticImageData } from "next/image";
import Link from "next/link";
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
  /** 포지션 필터가 걸리는 카드에, 라인을 골랐을 때만 넘긴다 */
  positionIcon?: StaticImageData;
  rows: LeaderboardRow[];
  isLoading: boolean;
  isError: boolean;
}

const RANK_CLASSES = [
  "bg-yellow text-darkBg2",
  "bg-leaderboard-medalSilver text-darkBg2",
  "bg-leaderboard-medalBronze text-darkBg2",
];
const DEFAULT_RANK_CLASS = "bg-surface-chip text-surface-muted";

const summonerHref = (riotName: string, riotNameTag: string) =>
  `/summoners/${encodeURIComponent(riotName)}/${encodeURIComponent(riotNameTag)}`;

const RowTitle = ({ row, highlighted }: { row: LeaderboardRow; highlighted: boolean }) => {
  if (row.players) {
    return (
      <div className="flex items-center gap-1 min-w-0 overflow-hidden whitespace-nowrap">
        {row.players.map((player, i) => (
          <Fragment key={`${player.riotName}#${player.riotNameTag}`}>
            {i > 0 && <span className="shrink-0 text-xs text-primary3">+</span>}
            <Link href={summonerHref(player.riotName, player.riotNameTag)} passHref>
              <a
                title={`${player.riotName}#${player.riotNameTag} 전적 보기`}
                className={`min-w-0 truncate text-sm transition-colors hover:text-blueText ${
                  highlighted ? "font-medium text-surface-heading" : "text-primary1"
                }`}
              >
                {player.riotName}
              </a>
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

const LeaderboardCard = ({ title, positionIcon, rows, isLoading, isError }: Props) => {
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
      return <p className="py-8 text-center text-sm text-redText">불러오지 못했습니다</p>;
    }
    if (rows.length === 0) {
      return <p className="py-8 text-center text-sm text-surface-muted">기록이 없습니다</p>;
    }
    return rows.map((row, i) => (
      <div
        key={row.key}
        className="flex min-h-[46px] items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-surface-rowHover"
      >
        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums ${
            RANK_CLASSES[i] ?? DEFAULT_RANK_CLASS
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
          {row.sub && <span className="truncate text-[11px] text-surface-muted">{row.sub}</span>}
        </div>
        <span
          className={`shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums ${row.valueClass}`}
        >
          {row.value}
        </span>
      </div>
    ));
  })();

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-surface-cardBorder bg-surface-card">
      <div className="flex items-center gap-1.5 border-b border-surface-rowLine px-4 pb-3 pt-3.5">
        <h3 className="whitespace-nowrap text-[15px] font-semibold text-surface-heading">
          {title}
        </h3>
        {positionIcon && (
          <span title="포지션 필터 적용" className="flex shrink-0">
            <Image src={positionIcon} alt="" width={13} height={13} />
          </span>
        )}
      </div>
      <div className="flex flex-col px-2 pt-1.5 pb-2">{body}</div>
    </div>
  );
};

export default LeaderboardCard;
