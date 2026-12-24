import React, { useState } from "react";
import MatchDetail from "@/features/matchHistory/MatchDetail";
import { GameParticipant, RecentGameRecord } from "@/data/types/record";
import { useQuery } from "@tanstack/react-query";
import LoadError from "@/components/ui/LoadError";
import { getGameRecords } from "@/services/record";
import { formatTimeAgo } from "@/utils/parseTime";
import SpriteImage from "@/components/ui/SpriteImage";
import Tooltip from "@/components/ui/Tooltip";
import { getChampionSprite } from "@/utils/spriteLoader";
import { MatchDetailSkeleton } from "@/features/summonerRecord/SummonerSkeletons";
import { getKdaColor } from "@/utils/statColors";
import ItemWithTooltip from "@/components/ui/ItemWithTooltip";
import SpellWithTooltip from "@/components/ui/SpellWithTooltip";
import RuneWithTooltip from "@/components/ui/RuneWithTooltip";
import { useGuildContext } from "@/hooks/auth/GuildContext";
import { getGameTypeMeta, isCompetitionGameType } from "@/features/competition/competitionMeta";
import { STALE_TIME } from "@/constants/staleTime";
import { formatKda, kdaRatio } from "@/utils/kda";
import { POSITION_LABELS } from "@/features/h2h/h2hHelpers";
import LaneIcon from "@/features/h2h/LaneIcon";

interface Props {
  matchData: RecentGameRecord;
  /** 옆 칼럼과 나란히 놓여 자리가 좁은지 */
  besideSidebar?: boolean;
}

const MatchItem = ({ matchData, besideSidebar = false }: Props) => {
  const [isOpen, setOpen] = useState(false);
  const toggleOpen = () => setOpen((prev) => !prev);
  const isWin = matchData.gameResult === "승";

  const { guildId: selectedGuildId } = useGuildContext();
  const guildId = selectedGuildId || undefined;

  const {
    data: gameData,
    isLoading: isLoadingGameData,
    isLoadingError: isGameDataError,
    refetch: refetchGameData,
  } = useQuery<GameParticipant[]>({
    queryKey: ["gameData", matchData.gameId, guildId],
    queryFn: () => getGameRecords(matchData.gameId, guildId),
    staleTime: STALE_TIME.MINUTES_3,
    enabled: isOpen && !!guildId,
  });

  const detailData = gameData;

  const itemArr = [
    { slot: 0, itemId: matchData.item0 },
    { slot: 1, itemId: matchData.item1 },
    { slot: 2, itemId: matchData.item2 },
    { slot: 3, itemId: matchData.item3 },
    { slot: 4, itemId: matchData.item4 },
    { slot: 5, itemId: matchData.item5 },
  ];

  const kdaRate = kdaRatio(matchData.kill, matchData.death, matchData.assist);

  // 스크림·예선·본선은 대회 경기다. 일반내전(1)만 담는 종합 탭에서는 아래 칸이 통째로 빠진다.
  const isCompetitionGame = !!matchData.gameType && isCompetitionGameType(matchData.gameType);
  const gameTypeMeta = getGameTypeMeta(matchData.gameType ?? "");
  const opponentLabel = matchData.opponentTeamName
    ? `vs ${matchData.opponentTeamName}`
    : "상대 미배정";

  const durationMin = Math.floor(matchData.timePlayed / 60);
  const durationSec = String(matchData.timePlayed % 60).padStart(2, "0");

  const resultLabel = isWin ? "승리" : "패배";
  const resultClass = isWin ? "text-teamWin" : "text-redText";
  const positionLabel = POSITION_LABELS[matchData.position] ?? matchData.position;
  const CHAMP_SRC = `https://ddragon.leagueoflegends.com/cdn/${process.env.NEXT_PUBLIC_DDRAGON_VERSION}/img/champion/${matchData.champNameEng}.png`;

  const renderKdaScore = () => (
    <>
      <div className="whitespace-nowrap text-sm font-bold min-[1120px]:text-base">
        <span className="text-primary1">{matchData.kill}</span>
        <span className="mx-0.5 font-normal text-primary2">/</span>
        <span className="text-redText">{matchData.death}</span>
        <span className="mx-0.5 font-normal text-primary2">/</span>
        <span className="text-primary1">{matchData.assist}</span>
      </div>
      <span className={`text-xs font-bold ${getKdaColor(kdaRate)}`}>{formatKda(kdaRate)} KDA</span>
    </>
  );

  const renderItemSlots = (size: "sm" | "md") => (
    <>
      {itemArr.map((item) => {
        const key = `${matchData.gameId}_${matchData.riotName}_slot${item.slot}`;
        const box = size === "sm" ? "h-[22px] w-[22px]" : "h-6 w-6";
        const px = size === "sm" ? 22 : 24;
        return item.itemId !== 0 ? (
          <ItemWithTooltip
            key={key}
            itemId={item.itemId}
            width={px}
            height={px}
            alt={`아이템 ${item.slot + 1}`}
            className={box}
          />
        ) : (
          <div key={key} className={`${box} rounded-[4px] bg-white/[0.06]`} />
        );
      })}
    </>
  );

  return (
    <div className="flex flex-col">
      <div
        role="button"
        tabIndex={0}
        onClick={toggleOpen}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") toggleOpen();
        }}
        // 승패는 왼쪽 3px 띠와 글자 색으로만 구분한다. 행 전체를 물들이면 목록이 얼룩져 보인다.
        className={`flex w-full cursor-pointer rounded-lg border border-l-[3px] border-surface-rowLine bg-surface-rowHover transition-colors ${
          isWin
            ? "border-l-teamWin hover:bg-[theme(colors.teamWin/0.06)]"
            : "border-l-redText hover:bg-[theme(colors.redText/0.06)]"
        }`}
      >
        {/* 1120px 미만 — 태블릿에선 최근 전적이 왼쪽 칼럼 옆 좁은 칸이라 한 줄 배치가 넘친다. 윗줄 챔피언·결과·KDA, 아랫줄 아이템. 스펠·룬은 펼친 상세에 있다. */}
        <div className="flex min-w-0 flex-1 flex-col gap-2 py-2.5 pl-3 pr-1 min-[1120px]:hidden">
          <div className="flex items-center gap-2.5">
            <Tooltip content={matchData.champName} compact className="relative shrink-0">
              <SpriteImage
                spriteData={getChampionSprite(matchData.champNameEng)}
                width={40}
                height={40}
                alt="챔피언"
                fallbackSrc={CHAMP_SRC}
                className="h-10 w-10 rounded-md"
              />
              <span className="absolute -bottom-1 -right-1 rounded border border-surface-chipBorder bg-surface-field px-1 text-[11px] font-semibold leading-4 text-primary1">
                {matchData.level}
              </span>
            </Tooltip>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-baseline gap-1.5">
                <span className={`shrink-0 text-[15px] font-bold ${resultClass}`}>
                  {resultLabel}
                </span>
                <span className="truncate text-[13px] font-semibold text-surface-heading">
                  {matchData.champName}
                </span>
              </div>
              <div className="mt-0.5 flex min-w-0 items-center gap-1 text-[11.5px] tabular-nums text-surface-muted">
                <span aria-hidden="true" className="shrink-0 opacity-70">
                  <LaneIcon position={matchData.position} size={13} />
                </span>
                <span className="truncate">
                  {positionLabel} · {durationMin}:{durationSec} ·{" "}
                  {formatTimeAgo(matchData.createDate)}
                </span>
              </div>
            </div>
            <div className="shrink-0 text-right">{renderKdaScore()}</div>
          </div>
          <div className="flex items-center gap-1">
            {renderItemSlots("sm")}
            {isCompetitionGame && (
              <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5 pl-1">
                <span
                  className={`shrink-0 whitespace-nowrap rounded px-1.5 py-0.5 text-[11px] font-bold ${gameTypeMeta.bgClass} ${gameTypeMeta.textClass}`}
                >
                  {gameTypeMeta.label}
                </span>
                <span
                  className="hidden min-w-0 truncate text-[11.5px] text-surface-muted sm:block"
                  title={matchData.opponentTeamName ?? undefined}
                >
                  {opponentLabel}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 데스크톱 좌측 - 승패 + 게임 시간 + 경과 시간 */}
        <div className="hidden w-[68px] shrink-0 flex-col items-center justify-center gap-1.5 border-r border-surface-rowLine py-3 min-[1120px]:flex">
          <span className={`text-[15px] font-bold ${resultClass}`}>{resultLabel}</span>
          <span className="text-center text-xs leading-snug text-primary2">
            {durationMin}:{durationSec}
          </span>
          <span className="whitespace-nowrap text-center text-xs leading-snug text-primary2">
            {formatTimeAgo(matchData.createDate)}
          </span>
        </div>

        {/* 데스크톱 본문 */}
        <div className="hidden min-w-0 flex-1 items-center gap-4 px-4 py-3 min-[1120px]:flex">
          <Tooltip content={matchData.champName} compact className="relative shrink-0">
            <SpriteImage
              spriteData={getChampionSprite(matchData.champNameEng)}
              width={56}
              height={56}
              alt="챔피언"
              fallbackSrc={CHAMP_SRC}
              className="h-14 w-14 rounded-md"
            />
            <span className="absolute -bottom-1 -right-1 rounded border border-surface-chipBorder bg-surface-field px-1 text-[11px] font-semibold leading-4 text-primary1">
              {matchData.level}
            </span>
          </Tooltip>

          {/* 그림만으로는 챔피언이 바로 안 읽혀 이름과 포지션을 글자로 붙인다. */}
          <div className="flex w-[72px] shrink-0 flex-col gap-0.5">
            <span className="truncate text-[13px] font-semibold text-surface-heading">
              {matchData.champName}
            </span>
            <span className="flex items-center gap-1 text-[11.5px] text-surface-muted">
              <span aria-hidden="true" className="opacity-70">
                <LaneIcon position={matchData.position} size={13} />
              </span>
              {positionLabel}
            </span>
          </div>

          {/* 스펠 + 룬 */}
          <div className="flex shrink-0 gap-0.5">
            <div className="flex flex-col gap-0.5">
              {matchData.summonerSpell1Key && (
                <SpellWithTooltip
                  spellKey={matchData.summonerSpell1Key}
                  spellName={matchData.summonerSpell1Name}
                  width={24}
                  height={24}
                  alt="스펠 1"
                  className="h-6 w-6 rounded-sm"
                />
              )}
              {matchData.summonerSpell2Key && (
                <SpellWithTooltip
                  spellKey={matchData.summonerSpell2Key}
                  spellName={matchData.summonerSpell2Name}
                  width={24}
                  height={24}
                  alt="스펠 2"
                  className="h-6 w-6 rounded-sm"
                />
              )}
            </div>
            <div className="flex flex-col gap-0.5">
              {matchData.keystoneIcon && (
                <RuneWithTooltip
                  iconPath={matchData.keystoneIcon}
                  runeName={matchData.keystoneName}
                  width={24}
                  height={24}
                  alt="메인 룬"
                />
              )}
              {matchData.substyleIcon && (
                <RuneWithTooltip
                  iconPath={matchData.substyleIcon}
                  runeName={matchData.substyleName}
                  width={24}
                  height={24}
                  alt="서브 룬"
                />
              )}
            </div>
          </div>

          <div className="flex w-24 shrink-0 flex-col items-center justify-center">
            {renderKdaScore()}
          </div>

          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
            {renderItemSlots("md")}
          </div>

          {/* 대회 정보 — 상대팀은 대회를 특정해 조회했을 때만 채워진다 */}
          {isCompetitionGame && (
            <div className="flex max-w-[132px] shrink-0 flex-col items-end gap-1">
              <span
                className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${gameTypeMeta.bgClass} ${gameTypeMeta.textClass}`}
              >
                {gameTypeMeta.label}
              </span>
              <span
                className="max-w-full truncate text-[11.5px] text-surface-muted"
                title={matchData.opponentTeamName ?? undefined}
              >
                {opponentLabel}
              </span>
            </div>
          )}
        </div>

        {/* 펼치기 버튼 */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleOpen();
          }}
          aria-expanded={isOpen}
          className="flex w-8 shrink-0 flex-col items-center justify-center rounded-r-lg text-surface-muted transition-colors hover:bg-white/[0.05] hover:text-surface-heading min-[1120px]:w-10"
        >
          <span className="sr-only">펼치기</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={`w-5 h-5 transition-transform duration-150 ${
              isOpen ? "rotate-180" : "rotate-0"
            }`}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>

      {/* 높이는 여닫을 때 한 번만 늘이고, 스켈레톤→표 교체는 같은 높이에서 페이드로 넘긴다. */}
      <div
        className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          {isLoadingGameData && <MatchDetailSkeleton besideSidebar={besideSidebar} />}
          {isGameDataError && (
            <LoadError message="경기 상세를 불러오지 못했습니다." onRetry={refetchGameData} />
          )}
          {!isLoadingGameData && detailData && (
            <div className="flex w-full min-w-0 animate-fadeIn flex-col pt-1.5 motion-reduce:animate-none">
              <MatchDetail
                participantData={detailData}
                meName={matchData.riotName}
                meTag={matchData.riotNameTag}
                besideSidebar={besideSidebar}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MatchItem;
