"use client";

import { useMemo, useState } from "react";
import AuthCheckError from "@/components/ui/AuthCheckError";
import TextCard from "@/components/ui/TextCard";
import useHydrated from "@/hooks/common/useHydrated";
import usePageHeader from "@/hooks/common/usePageHeader";
import useClanLeaderboard from "@/hooks/leaderboard/useClanLeaderboard";
import ActivityHero, { buildRecentDays } from "@/features/leaderboard/ActivityHero";
import HighlightCards from "@/features/leaderboard/HighlightCards";
import LeaderboardCard, { LeaderboardRow } from "@/features/leaderboard/LeaderboardCard";
import LeaderboardPositionFilter from "@/features/leaderboard/LeaderboardPositionFilter";
import { Position } from "@/services/statistics";
import { ChampionCombination, PentakillEntry } from "@/data/types/leaderboard";
import { lastLeaderboardRefresh } from "@/utils/leaderboardSchedule";
import StatPageTitle from "@/features/statistics/StatPageTitle";
import { getWinRateColor } from "@/utils/statColors";

const pct = (value: number | string) => `${Number(value).toFixed(2)}%`;

const comboRows = (combos: ChampionCombination[] = []): LeaderboardRow[] =>
  combos.map((c) => ({
    key: c.champions.map((ch) => ch.champNameEng).join("+"),
    champions: c.champions,
    sub: `${c.win}승 ${c.lose}패`,
    value: pct(c.winRate),
    valueClass: getWinRateColor(c.winRate),
  }));

// 펜타킬은 경기 단위로 오므로 유저별로 합친다. 동률이면 최근에 달성한 유저가 위다.
const pentaRows = (entries: PentakillEntry[] = []): LeaderboardRow[] => {
  const byPlayer = new Map<string, { entry: PentakillEntry; count: number; last: string }>();
  entries.forEach((entry) => {
    const prev = byPlayer.get(entry.playerCode);
    byPlayer.set(entry.playerCode, {
      entry,
      count: (prev?.count ?? 0) + entry.pentaKills,
      last: prev && prev.last > entry.registeredDate ? prev.last : entry.registeredDate,
    });
  });
  return Array.from(byPlayer.values())
    .sort((a, b) => b.count - a.count || b.last.localeCompare(a.last))
    .slice(0, 5)
    .map(({ entry, count }) => ({
      key: entry.playerCode,
      players: [entry],
      sub: "",
      value: `${count}회`,
      valueClass: "text-surface-heading",
    }));
};

const formatRange = (days: string[]) => {
  const [y, m, d] = days[0].split("-");
  const [, m2, d2] = days[days.length - 1].split("-");
  return `${y}.${m}.${d} – ${m2}.${d2}`;
};

type RankCard = {
  title: string;
  rows: LeaderboardRow[];
  query: { isPending: boolean; isLoadingError: boolean; refetch: () => void };
};

const LeaderboardPage = () => {
  const [position, setPosition] = useState<Position>("ALL");
  const { guildId, guilds, isLoggedIn, isAuthError, isLoadingGuilds } = usePageHeader();
  const q = useClanLeaderboard(guildId, position);
  // 정오 전에는 어제 정오 집계를 보고 있으므로 기간 끝도 어제다.
  // 정적 HTML에는 빌드한 날짜가 남으므로, 브라우저가 오늘 날짜를 알기 전에는 임시 날짜로 자리만 잡고 숨긴다.
  const isTodayKnown = useHydrated();
  const days = useMemo(
    () =>
      buildRecentDays(
        isTodayKnown ? new Date(lastLeaderboardRefresh(Date.now())) : new Date(2000, 0, 31)
      ),
    [isTodayKnown]
  );

  const clanName = guilds.find((guild) => guild.id === guildId)?.name ?? "클랜";

  const positionCards: RankCard[] = [
    {
      title: "판수",
      query: q.mostGames,
      rows: (q.mostGames.data ?? []).map((u) => ({
        key: u.playerCode,
        players: [u],
        sub: `${u.win}승 ${u.lose}패`,
        value: `${u.totalCount}판`,
        valueClass: "text-surface-heading",
      })),
    },
    {
      title: "우수 성적",
      query: q.bestUsers,
      rows: (q.bestUsers.data ?? []).map((u) => ({
        key: u.playerCode,
        players: [u],
        sub: `${u.totalCount}판`,
        value: pct(u.winRate),
        valueClass: getWinRateColor(u.winRate),
      })),
    },
    {
      title: "챔피언 픽률",
      query: q.pickRate,
      rows: (q.pickRate.data ?? []).map((c) => ({
        key: c.champNameEng,
        champions: [c],
        sub: `${c.matchCount}경기`,
        value: pct(c.pickRate),
        valueClass: "text-surface-heading",
      })),
    },
    {
      title: "챔피언 메타",
      query: q.metaChampions,
      rows: (q.metaChampions.data ?? []).map((c) => ({
        key: c.champNameEng,
        champions: [c],
        sub: `${c.win}승 ${c.lose}패`,
        value: pct(c.winRate),
        valueClass: getWinRateColor(c.winRate),
      })),
    },
  ];

  const comboCards: RankCard[] = [
    {
      title: "함께한 듀오",
      query: q.duos,
      rows: (q.duos.data ?? []).map((d) => ({
        key: d.players.map((p) => p.playerCode).join("+"),
        players: d.players,
        sub: pct(d.winRate),
        value: `${d.totalCount}판`,
        valueClass: "text-surface-heading",
      })),
    },
    { title: "강한 바텀 조합", query: q.botCombos, rows: comboRows(q.botCombos.data) },
    {
      title: "강한 미드·정글 조합",
      query: q.midJugCombos,
      rows: comboRows(q.midJugCombos.data),
    },
    {
      title: "현재 연승",
      query: q.winStreaks,
      rows: (q.winStreaks.data ?? []).map((s) => ({
        key: s.playerCode,
        players: [s],
        sub: "",
        value: `${s.streak}연승`,
        valueClass: "text-surface-heading",
      })),
    },
    {
      title: "최근 상승세",
      query: q.risingStars,
      rows: (q.risingStars.data ?? []).map((r) => ({
        key: r.playerCode,
        players: [r],
        sub: `${pct(r.previous.winRate)} → ${pct(r.current.winRate)}`,
        value: `+${r.improvementPp.toFixed(2)}%p`,
        valueClass: "text-blueText",
      })),
    },
    {
      title: "펜타킬",
      query: q.highlights,
      rows: pentaRows(q.highlights.data?.pentakills.entries),
    },
  ];

  const pageHead = <title>{`${clanName} 리더보드 - GMOK`}</title>;

  // 공개 길드가 있으면 비로그인도 볼 수 있어, 볼 수 있는 길드가 없을 때만 막는다
  if (!isLoadingGuilds && guilds.length === 0) {
    return (
      <div className="w-full md:max-w-[1080px] mx-auto">
        {pageHead}
        {isAuthError ? (
          <AuthCheckError className="mt-14" />
        ) : (
          <TextCard text={isLoggedIn ? "소속된 클랜이 없어요" : "로그인 후 이용할 수 있어요"} />
        )}
      </div>
    );
  }

  return (
    <div className="w-full md:max-w-[1080px] mx-auto pb-16">
      {pageHead}
      <section className="mt-7">
        <StatPageTitle
          title="리더보드"
          description={
            isTodayKnown
              ? `최근 30일 · ${formatRange(days)} · 매일 정오 갱신`
              : "최근 30일 · 매일 정오 갱신"
          }
        />
        <ActivityHero
          activity={q.activity.data}
          isLoading={q.activity.isPending}
          isError={q.activity.isLoadingError}
          onRetry={q.activity.refetch}
          days={days}
          showsDates={isTodayKnown}
        />
      </section>

      <section className="mt-10">
        <h2 className="text-[17px] font-semibold text-surface-heading">명장면</h2>
        <HighlightCards
          highlights={q.highlights.data}
          isLoading={q.highlights.isPending}
          isError={q.highlights.isLoadingError}
          onRetry={q.highlights.refetch}
        />
      </section>

      <section className="mt-10">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-3">
          <h2 className="text-[17px] font-semibold text-surface-heading">포지션별 순위</h2>
          <div className="w-full sm:w-auto sm:ml-auto">
            <LeaderboardPositionFilter selected={position} onSelect={setPosition} />
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {positionCards.map((card) => (
            <LeaderboardCard
              key={card.title}
              title={card.title}
              rows={card.rows}
              isLoading={card.query.isPending}
              isError={card.query.isLoadingError}
              onRetry={card.query.refetch}
            />
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-[17px] font-semibold text-surface-heading">조합 · 기록</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {comboCards.map((card) => (
            <LeaderboardCard
              key={card.title}
              title={card.title}
              rows={card.rows}
              isLoading={card.query.isPending}
              isError={card.query.isLoadingError}
              onRetry={card.query.refetch}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

export default LeaderboardPage;
