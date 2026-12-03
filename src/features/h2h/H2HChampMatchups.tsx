import { useEffect, useRef, useState } from "react";
import { H2HMatchup, LanePosition } from "@/data/types/h2h";
import colors from "@/styles/colors";
import useChampionKoNames from "@/hooks/useChampionKoNames";
import { formatKda } from "@/utils/kda";
import { LanePos, TopLanePair, v2WinRateColor } from "./h2hHelpers";
import ChampPortrait from "./ChampPortrait";
import LaneTabs, { LaneTabValue } from "./LaneTabs";
import SectionCard from "./SectionCard";
import H2HTopLanePairCard from "./H2HTopLanePairCard";
import LoadMoreButton from "./LoadMoreButton";
import { SameLaneChip, SortChip, SortOption } from "./chips";

const PAGE_SIZE = 5;

type MatchupSort = "count" | "winRate" | "kda";

const SORT_OPTIONS: SortOption<MatchupSort>[] = [
  { key: "count", label: "판수순" },
  { key: "winRate", label: "승률순" },
  { key: "kda", label: "KDA순" },
];

interface MatchupGroup {
  champ: string;
  lane: LanePosition;
  games: number;
  wins: number;
  kdaSum: number;
  children: H2HMatchup[];
}

interface ChildRowProps {
  matchup: H2HMatchup;
  koName: (en?: string | null) => string;
}

// 펼친 자식 행 — 상대 챔피언 매치업
const MatchupChildRow = ({ matchup, koName }: ChildRowProps) => {
  const wr = Math.round((matchup.wins / matchup.count) * 100);
  const winPct = (matchup.wins / matchup.count) * 100;
  // 교차 신호: 맞라인 = 노란 테두리 / 다른 라인 = 회색 테두리
  const cross = matchup.myLane !== matchup.oppoLane;
  const laneColor = cross ? colors.primary2 : colors.yellow;
  return (
    <div className="flex items-center gap-3 border-t border-surface-rowLine px-3 py-2 transition-colors hover:bg-surface-hoverBg">
      <span className="text-redText shrink-0 w-[22px] text-center text-[11px] font-bold">VS</span>
      <ChampPortrait
        en={matchup.oppoChamp}
        lane={matchup.oppoLane}
        size={30}
        ringColor={laneColor}
      />
      <div className="min-w-0 flex-1">
        <div className="text-primary1 truncate text-[13px]">{koName(matchup.oppoChamp)}</div>
      </div>
      <div className="shrink-0 w-16 text-center text-xs whitespace-nowrap tabular-nums">
        <b className="text-teamWin">{matchup.wins}</b>
        <span className="text-surface-muted">승 </span>
        <b className="text-redText">{matchup.count - matchup.wins}</b>
        <span className="text-surface-muted">패</span>
      </div>
      <div className="relative hidden shrink-0 sm:block w-[84px] h-3.5 overflow-hidden rounded bg-surface-chip">
        <div
          className="bg-blueText absolute left-0 top-0 bottom-0 opacity-[0.55]"
          style={{ width: `${winPct}%` }}
        />
        <div
          className="bg-redText absolute right-0 top-0 bottom-0 opacity-[0.5]"
          style={{ width: `${100 - winPct}%` }}
        />
        <span className="absolute bottom-0 right-[5px] top-0 flex items-center text-[11px] tabular-nums text-surface-subtle">
          {matchup.count}판
        </span>
      </div>
      <div className="shrink-0 w-[54px] text-center whitespace-nowrap">
        <div className="text-primary1 text-xs tabular-nums">{matchup.myKda}</div>
        <div className="text-[11px] text-surface-muted">내 KDA</div>
      </div>
      <div className="shrink-0 w-11 text-right">
        <div className="text-sm font-bold tabular-nums" style={{ color: v2WinRateColor(wr) }}>
          {wr}%
        </div>
      </div>
    </div>
  );
};

interface GroupProps {
  group: MatchupGroup;
  koName: (en?: string | null) => string;
  defaultOpen: boolean;
}

// 챔피언 + 라인 그룹 (펼침 헤더)
const ChampGroup = ({ group, koName, defaultOpen }: GroupProps) => {
  const [open, setOpen] = useState(defaultOpen);
  const wr = Math.round((group.wins / group.games) * 100);
  const winPct = (group.wins / group.games) * 100;
  const kda = formatKda(group.kdaSum / group.games);
  const children = [...group.children].sort((a, b) => b.count - a.count);
  return (
    <div
      className="overflow-hidden rounded-lg border border-surface-rowLine bg-surface-rowHover"
      style={{ borderLeft: `3px solid ${v2WinRateColor(wr)}` }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-surface-hoverBg"
      >
        <ChampPortrait en={group.champ} lane={group.lane} size={42} mine />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-surface-heading">
            {koName(group.champ)}
          </div>
        </div>
        <div className="w-20 text-center shrink-0">
          <div className="text-xs tabular-nums text-primary1">{group.games}게임</div>
          <div className="text-[11px] tabular-nums">
            <b className="text-teamWin">{group.wins}</b>
            <span className="text-surface-muted">승 </span>
            <b className="text-redText">{group.games - group.wins}</b>
            <span className="text-surface-muted">패</span>
          </div>
        </div>
        <div className="relative shrink-0 w-[84px] h-4 overflow-hidden rounded bg-surface-chip">
          <div
            className="bg-blueText absolute left-0 top-0 bottom-0 opacity-[0.6]"
            style={{ width: `${winPct}%` }}
          />
          <div
            className="bg-redText absolute right-0 top-0 bottom-0 opacity-[0.55]"
            style={{ width: `${100 - winPct}%` }}
          />
          <span className="absolute bottom-0 left-1.5 top-0 flex items-center text-[11px] text-surface-heading">
            {children.length}개 매치업
          </span>
        </div>
        <div className="w-[54px] text-center shrink-0">
          <div className="text-primary1 text-[13px] tabular-nums">{kda}</div>
          <div className="text-[11px] text-surface-muted">내 KDA</div>
        </div>
        <div className="w-11 text-right shrink-0">
          <div className="text-base font-bold tabular-nums" style={{ color: v2WinRateColor(wr) }}>
            {wr}%
          </div>
        </div>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke={colors.surface.muted}
          strokeWidth="2"
          className="transition-transform duration-[120ms] shrink-0"
          style={{ transform: open ? "rotate(180deg)" : "none" }}
        >
          <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          {open && (
            <div className="bg-surface-field">
              {children.map((m, i) => (
                // eslint-disable-next-line react/no-array-index-key
                <MatchupChildRow key={i} matchup={m} koName={koName} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface Props {
  matchups: H2HMatchup[];
  topLanePair: TopLanePair | null;
}

const H2HChampMatchups = ({ matchups, topLanePair }: Props) => {
  const koName = useChampionKoNames();
  const [lane, setLane] = useState<LaneTabValue>("ALL");
  const [sameLaneOnly, setSameLaneOnly] = useState(false);
  const [sortBy, setSortBy] = useState<MatchupSort>("count");
  const [visible, setVisible] = useState(PAGE_SIZE);

  // 라인 탭·맞라인만·정렬 변경 시 다시 처음부터
  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [lane, sameLaneOnly, sortBy]);

  const totalGames = matchups.reduce((s, m) => s + m.count, 0) || 1;
  const laneShare = (v: LanePos) =>
    Math.round(
      (matchups.filter((m) => m.myLane === v).reduce((s, m) => s + m.count, 0) / totalGames) * 100
    );

  const filtered = matchups
    .filter((m) => lane === "ALL" || m.myLane === lane)
    .filter((m) => !sameLaneOnly || m.myLane === m.oppoLane);

  const groupsMap: Record<string, MatchupGroup> = {};
  filtered.forEach((m) => {
    const key = `${m.myChamp}|${m.myLane}`; // 내 챔피언 + 라인 복합 키
    if (!groupsMap[key]) {
      groupsMap[key] = {
        champ: m.myChamp,
        lane: m.myLane,
        games: 0,
        wins: 0,
        kdaSum: 0,
        children: [],
      };
    }
    const grp = groupsMap[key];
    grp.games += m.count;
    grp.wins += m.wins;
    grp.kdaSum += (parseFloat(m.myKda) || 0) * m.count;
    grp.children.push(m);
  });
  // 그룹 정렬: 선택 기준 desc, 동률 시 판수 desc
  const groups = Object.values(groupsMap).sort((a, b) => {
    if (sortBy === "winRate") {
      return b.wins / b.games - a.wins / a.games || b.games - a.games;
    }
    if (sortBy === "kda") {
      return b.kdaSum / b.games - a.kdaSum / a.games || b.games - a.games;
    }
    return b.games - a.games || b.wins / b.games - a.wins / a.games;
  });
  const shown = groups.slice(0, visible);
  const remaining = groups.length - shown.length;

  const prevCountRef = useRef(shown.length);
  const prevCount = prevCountRef.current;
  useEffect(() => {
    prevCountRef.current = shown.length;
  }, [shown.length]);

  return (
    <SectionCard
      title="라인 · 챔피언 매치업"
      rightSlot={
        <div className="flex items-center gap-1">
          <SameLaneChip active={sameLaneOnly} onChange={setSameLaneOnly} />
          <SortChip value={sortBy} options={SORT_OPTIONS} onChange={setSortBy} />
        </div>
      }
    >
      <div className="px-3 pt-3">
        <LaneTabs value={lane} onChange={setLane} share={laneShare} />
      </div>
      <div className="p-3 flex flex-col gap-2.5">
        {topLanePair && (
          <H2HTopLanePairCard label="가장 많이 맞붙은 라인" {...topLanePair} separator="vs" />
        )}
        {groups.length > 0 ? (
          shown.map((g, i) => {
            const isNew = i >= prevCount;
            return (
              <div
                key={`${g.champ}|${g.lane}`}
                className={isNew ? "motion-safe:animate-fadeUp" : undefined}
                style={isNew ? { animationDelay: `${(i - prevCount) * 60}ms` } : undefined}
              >
                <ChampGroup group={g} koName={koName} defaultOpen={false} />
              </div>
            );
          })
        ) : (
          <div className="p-6 text-center text-[13px] text-surface-muted">
            해당 라인 매치업이 없어요
          </div>
        )}
        {remaining > 0 && (
          <LoadMoreButton onClick={() => setVisible((v) => v + PAGE_SIZE)} remaining={remaining} />
        )}
      </div>
    </SectionCard>
  );
};

export default H2HChampMatchups;
