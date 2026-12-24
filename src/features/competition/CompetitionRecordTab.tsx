import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  CompetitionListSkeleton,
  MatchListSkeleton,
} from "@/features/summonerRecord/SummonerSkeletons";
import { RecentGameRecord } from "@/data/types/record";
import { CompetitionStatus, PlayerCompetitionItem } from "@/data/types/competition";
import { getRecentRecords } from "@/services/record";
import LoadErrorCard from "@/components/ui/LoadErrorCard";
import MatchItem from "@/features/matchHistory/MatchItem";
import usePlayerCompetitions from "@/hooks/competition/usePlayerCompetitions";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import { STALE_TIME } from "@/constants/staleTime";
import { formatKda } from "@/utils/kda";
import PlayerCompetitionCard from "./PlayerCompetitionCard";
import { positionLabel } from "./competitionMeta";

interface Props {
  guildId?: string;
  playerCode: string | null;
  riotName: string;
  riotTag: string;
}

const FILTERS: { label: string; status?: CompetitionStatus }[] = [
  { label: "전체", status: undefined },
  { label: "진행중", status: "IN_PROGRESS" },
  { label: "종료", status: "CLOSED" },
];

/** 대회 경기 목록. competitionId를 주면 백엔드가 teamName·opponentTeamName을 채워준다. */
const CompetitionGames = ({
  guildId,
  riotName,
  riotTag,
  competition,
  onBack,
}: {
  guildId?: string;
  riotName: string;
  riotTag: string;
  competition: PlayerCompetitionItem;
  onBack: () => void;
}) => {
  const { data, isLoading, isLoadingError, refetch } = useQuery<RecentGameRecord[]>({
    queryKey: ["competitionPlayerGames", guildId, riotName, riotTag, competition.competitionId],
    queryFn: () =>
      getRecentRecords(riotName, riotTag, guildId, { competitionId: competition.competitionId }),
    enabled: !!guildId && !!riotName,
    staleTime: STALE_TIME.MINUTE_1,
  });
  const games = data ?? [];

  const summary = [
    {
      label: "전적",
      value: `${competition.record.win}승 ${competition.record.lose}패`,
      className: "text-primary1",
    },
    {
      label: "승률",
      value: `${competition.record.winRate}%`,
      className: competition.record.winRate > 50 ? "text-yellow" : "text-primary2",
    },
    { label: "KDA", value: formatKda(competition.record.kda), className: "text-primary1" },
    { label: "경기 수", value: String(competition.record.games), className: "text-primary1" },
  ];

  const renderGames = () => {
    if (isLoading) return <MatchListSkeleton count={4} />;
    if (isLoadingError) {
      return <LoadErrorCard message="경기 기록을 불러오지 못했습니다." onRetry={refetch} />;
    }
    if (games.length === 0) {
      return (
        <div className="rounded-xl border border-surface-cardBorder bg-surface-card py-11 text-center text-[13px] text-surface-muted">
          이 대회의 경기 기록이 없습니다
        </div>
      );
    }
    return (
      <div className="flex min-w-0 flex-col gap-4">
        {games.map((game) => (
          <MatchItem key={game.gameId} matchData={game} />
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="flex h-8 items-center rounded-lg border border-surface-cardBorder bg-surface-card px-3 text-[13px] text-surface-muted transition-colors hover:border-surface-hoverBorder hover:text-surface-heading focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText"
        >
          ← 참가 대회
        </button>
        <span className="min-w-0 break-words text-base font-semibold text-primary1">
          {competition.name}
        </span>
        {competition.team && (
          <span className="text-xs text-primary2">
            {competition.team.name} · {positionLabel(competition.team.position)}
          </span>
        )}
        <Link
          href={`/competitions/${competition.competitionId}`}
          className="ml-auto text-xs text-blueText hover:text-primary1"
        >
          대회 현황판 →
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-7 rounded-xl border border-surface-cardBorder bg-surface-card px-5 py-4">
        {summary.map((item) => (
          <div key={item.label} className="flex flex-col gap-1">
            <span className="text-[11px] text-primary2">{item.label}</span>
            <span className={`text-[19px] font-semibold tabular-nums ${item.className}`}>
              {item.value}
            </span>
          </div>
        ))}
      </div>

      {renderGames()}
    </div>
  );
};

const CompetitionRecordTab = ({ guildId, playerCode, riotName, riotTag }: Props) => {
  const [statusFilter, setStatusFilter] = useState<CompetitionStatus | undefined>(undefined);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const { isMember } = useGuildManagement();
  const { competitions, isLoading, isLoadingError, refetch } = usePlayerCompetitions(
    guildId ?? "",
    playerCode,
    isMember
  );

  const filtered = useMemo(
    () =>
      statusFilter ? competitions.filter((item) => item.status === statusFilter) : competitions,
    [competitions, statusFilter]
  );

  const selected = competitions.find((item) => item.competitionId === selectedId) ?? null;

  if (!isMember) {
    return (
      <div className="rounded-xl border border-surface-cardBorder bg-surface-card py-11 text-center text-[13px] text-surface-muted">
        소속된 클랜에서만 볼 수 있습니다
      </div>
    );
  }
  if (isLoading) return <CompetitionListSkeleton />;
  if (isLoadingError) {
    return <LoadErrorCard message="대회 기록을 불러오지 못했습니다." onRetry={refetch} />;
  }

  if (selected) {
    return (
      <CompetitionGames
        guildId={guildId}
        riotName={riotName}
        riotTag={riotTag}
        competition={selected}
        onBack={() => setSelectedId(null)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label="대회 상태"
          className="flex max-w-full gap-0.5 overflow-x-auto rounded-lg border border-surface-cardBorder bg-surface-card p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {FILTERS.map((filter) => {
            const active = filter.status === statusFilter;
            return (
              <button
                key={filter.label}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(filter.status)}
                className={`flex h-8 shrink-0 items-center whitespace-nowrap rounded-md px-3 text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText ${
                  active
                    ? "bg-surface-accentBg font-medium text-surface-heading"
                    : "text-surface-muted hover:bg-surface-hoverBg hover:text-surface-heading"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
        <span className="ml-auto text-[13px] text-surface-muted">
          참가한 대회 <span className="tabular-nums text-primary1">{competitions.length}</span>개
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-surface-cardBorder bg-surface-card py-11 text-center text-[13px] text-surface-muted">
          참가한 대회가 없습니다
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {filtered.map((item) => (
            <PlayerCompetitionCard
              key={item.competitionId}
              item={item}
              onSelect={() => setSelectedId(item.competitionId)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CompetitionRecordTab;
