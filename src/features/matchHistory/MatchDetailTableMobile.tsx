import Image from "next/image";
import React from "react";
import PlayerNameButton from "@/features/matchHistory/PlayerNameButton";
import EyeIcon from "@/assets/images/eye.png";
import WardIcon from "@/assets/images/ward.png";
import SpriteImage from "@/components/ui/SpriteImage";
import Tooltip from "@/components/ui/Tooltip";
import { getChampionSprite } from "@/utils/spriteLoader";
import { getKdaColor } from "@/utils/statColors";
import ItemWithTooltip from "@/components/ui/ItemWithTooltip";
import SpellWithTooltip from "@/components/ui/SpellWithTooltip";
import RuneWithTooltip from "@/components/ui/RuneWithTooltip";
import { formatKda } from "@/utils/kda";

interface Player {
  name: string;
  tag: string;
  champName: string;
  champNameEng: string;
  level: number;
  kda: string;
  kdaRate: number;
  damage: number;
  damageTaken: number;
  visionScore: number;
  wards: number;
  items: number[];
  spells: string[];
  spellNames: string[];
  keystone: string;
  keystoneName: string;
  perk: string;
  perkName: string;
  killParticipation: number;
}

interface TeamSummary {
  kills: number;
  deaths: number;
  assists: number;
  damage: number;
}

interface MatchDetailProps {
  players: Player[];
  isWin: boolean;
  maxDamage: number;
  maxDamageTaken: number;
  teamLabel: string;
  teamSummary: TeamSummary;
  meName?: string;
  meTag?: string;
}

// 챔피언·빌드 / 소환사·아이템 / KDA / 피해량 / 시야
// 소환사 열(1fr)이 아이템 6개를 한 줄로 담아야 해서 나머지는 좁게 잡는다. 폭 360px 기기에서 여유가 1px뿐이다.
const GRID_COLUMNS = "48px minmax(0,1fr) 62px 56px 26px";

const MatchDetailTableMobile = ({
  players,
  isWin,
  maxDamage,
  maxDamageTaken,
  teamLabel,
  teamSummary,
  meName,
  meTag,
}: MatchDetailProps) => {
  // 전적 주인이 없는 표(대회 경기 등)는 모두 같은 색으로 둔다.
  const nameClass = (name: string, tag: string) => {
    if (!meName) return "text-primary1";
    return name === meName && tag === meTag ? "font-bold text-surface-heading" : "text-primary2";
  };
  const headerClass = isWin ? "border-teamWin bg-winRowBg" : "border-teamLoss bg-loseRowBg";
  const pillClass = isWin ? "bg-teamWin/[0.14] text-teamWin" : "bg-teamLoss/[0.14] text-teamLoss";
  const rowTintClass = isWin ? "bg-teamWin/[0.04]" : "bg-teamLoss/[0.04]";

  return (
    <div className="w-full min-w-0 bg-darkBg2 border border-surface-cardBorder rounded-[10px] overflow-hidden text-xs">
      {/* 팀 요약 헤더 */}
      <div
        className={`flex items-center justify-between py-1.5 pr-3 border-l-[3px] ${headerClass}`}
      >
        <div className="flex items-center gap-2 pl-2.5 min-w-0">
          <span className={`text-[11px] font-bold rounded px-1.5 py-0.5 shrink-0 ${pillClass}`}>
            {isWin ? "승리" : "패배"}
          </span>
          <span className="text-[11px] text-primary2 truncate">{teamLabel}</span>
        </div>
        <div className="flex items-center gap-2.5 text-[11px] tabular-nums shrink-0">
          <span className="text-primary2">
            <span className="text-primary1 font-bold">
              {teamSummary.kills} / {teamSummary.deaths} / {teamSummary.assists}
            </span>
          </span>
          <span className="text-primary2">
            딜{" "}
            <span className="text-primary1 font-bold">{teamSummary.damage.toLocaleString()}</span>
          </span>
        </div>
      </div>

      {/* 열 제목 */}
      <div
        className="grid items-center gap-[5px] px-2 py-1 text-[11px] text-surface-muted text-center"
        style={{ gridTemplateColumns: GRID_COLUMNS }}
      >
        <div />
        <div className="text-left">소환사</div>
        <div>KDA</div>
        <div>피해량</div>
        <div>시야</div>
      </div>

      {/* 플레이어 행 */}
      {players.map((player) => (
        <div
          key={`${player.name}-${player.tag}`}
          className={`grid items-center gap-[5px] px-2 py-1.5 border-b border-surface-rowLine last:border-b-0 ${rowTintClass}`}
          style={{ gridTemplateColumns: GRID_COLUMNS }}
        >
          {/* 1. 챔피언(+레벨) · 스펠 · 룬 */}
          <div className="flex items-center gap-0.5">
            <div className="relative w-[24px] h-[24px] shrink-0">
              <Tooltip content={player.champName} compact>
                <SpriteImage
                  spriteData={getChampionSprite(player.champNameEng)}
                  width={24}
                  height={24}
                  alt="챔피언"
                  fallbackSrc={`https://ddragon.leagueoflegends.com/cdn/${process.env.NEXT_PUBLIC_DDRAGON_VERSION}/img/champion/${player.champNameEng}.png`}
                  className="w-[24px] h-[24px] rounded-md"
                />
              </Tooltip>
              <span className="absolute -bottom-1 -right-1 text-[8px] font-bold leading-none text-primary1 rounded px-0.5 py-px border border-surface-chipBorder bg-surface-field">
                {player.level}
              </span>
            </div>
            <div className="flex">
              <div className="flex flex-col gap-px">
                <SpellWithTooltip
                  spellKey={player.spells[0]}
                  spellName={player.spellNames[0]}
                  width={11}
                  height={11}
                  alt="스펠 1"
                  className="w-[11px] h-[11px] rounded-sm"
                />
                <SpellWithTooltip
                  spellKey={player.spells[1]}
                  spellName={player.spellNames[1]}
                  width={11}
                  height={11}
                  alt="스펠 2"
                  className="w-[11px] h-[11px] rounded-sm"
                />
              </div>
              <div className="flex flex-col gap-px">
                <RuneWithTooltip
                  iconPath={player.keystone}
                  runeName={player.keystoneName}
                  width={11}
                  height={11}
                  alt="룬 1"
                />
                <RuneWithTooltip
                  iconPath={player.perk}
                  runeName={player.perkName}
                  width={11}
                  height={11}
                  alt="룬 2"
                />
              </div>
            </div>
          </div>

          {/* 2. 소환사 · 아이템 */}
          <div className="min-w-0">
            <PlayerNameButton
              name={player.name}
              tag={player.tag}
              isCenter={false}
              className={`text-[11px] ${nameClass(player.name, player.tag)}`}
            />
            <div className="mt-0.5 flex gap-px overflow-hidden">
              {[0, 1, 2, 3, 4, 5].map((slot) =>
                player.items[slot] !== 0 ? (
                  <ItemWithTooltip
                    key={`slot-${slot}`}
                    itemId={player.items[slot]}
                    width={11}
                    height={11}
                    alt={`아이템 ${slot + 1}`}
                    className="w-[11px] h-[11px] rounded-[3px] shrink-0"
                  />
                ) : (
                  <div
                    key={`empty-slot-${slot}`}
                    className="w-[11px] h-[11px] rounded-[3px] shrink-0 bg-slotEmpty"
                  />
                )
              )}
            </div>
          </div>

          {/* 3. KDA */}
          <div className="flex flex-col items-center leading-tight">
            <span className="text-[11px] tabular-nums text-primary1">{player.kda}</span>
            <span className={`text-[11px] font-bold tabular-nums ${getKdaColor(player.kdaRate)}`}>
              {formatKda(player.kdaRate)}
            </span>
          </div>

          {/* 4. 가한/받은 피해 */}
          <div className="flex flex-col gap-1">
            <div>
              <span className="text-[11px] tabular-nums text-primary1">
                {player.damage.toLocaleString()}
              </span>
              <div className="h-1 w-full rounded-full overflow-hidden bg-slotEmpty">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-damageAmberFrom to-damageAmberTo"
                  style={{
                    width: `${(player.damage / maxDamage) * 100}%`,
                  }}
                />
              </div>
            </div>
            <div>
              <span className="text-[11px] tabular-nums text-primary1">
                {player.damageTaken.toLocaleString()}
              </span>
              <div className="h-1 w-full rounded-full overflow-hidden bg-slotEmpty">
                <div
                  className="h-full rounded-full bg-damageSlate"
                  style={{
                    width: `${(player.damageTaken / maxDamageTaken) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* 5. 시야 */}
          <div className="flex flex-col items-center gap-0.5">
            <div className="flex items-center gap-0.5">
              <Tooltip content="시야 점수" compact>
                <div className="flex items-center justify-center w-3 h-3">
                  <Image
                    src={EyeIcon}
                    alt="vision score icon"
                    width={12}
                    height={12}
                    className="w-full h-full object-contain"
                  />
                </div>
              </Tooltip>
              <span className="text-[11px] tabular-nums text-primary1">{player.visionScore}</span>
            </div>
            <div className="flex items-center gap-0.5">
              <Tooltip content="제어 와드 개수" compact>
                <div className="flex items-center justify-center w-2.5 h-2.5">
                  <Image
                    src={WardIcon}
                    alt="ward icon"
                    width={10}
                    height={10}
                    className="w-full h-full object-contain"
                  />
                </div>
              </Tooltip>
              <span className="text-[11px] text-surface-muted tabular-nums">{player.wards}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
export default MatchDetailTableMobile;
