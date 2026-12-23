import { GameParticipant } from "@/data/types/record";
import MatchDetailTable from "@/features/matchHistory/MatchDetailTable";
import MatchDetailTableMobile from "@/features/matchHistory/MatchDetailTableMobile";
import { kdaRatio } from "@/utils/kda";

interface Props {
  participantData: GameParticipant[];
  /** 이 전적의 주인. 상세 표에서 이 소환사 이름만 강조한다. */
  meName?: string;
  meTag?: string;
  /** 옆에 다른 칼럼이 있어 좁은 자리면 PC 표를 더 넓은 화면부터 쓴다. */
  besideSidebar?: boolean;
}

const MatchDetail = ({ participantData, meName, meTag, besideSidebar = false }: Props) => {
  const wideClass = besideSidebar ? "min-[1120px]:flex" : "md:flex";
  const narrowClass = besideSidebar ? "min-[1120px]:hidden" : "md:hidden";

  const mapParticipantData = (participants: GameParticipant[]) => {
    const totalTeamKills = participants.reduce((sum, p) => sum + p.kill, 0);
    return participants.map((participant) => ({
      name: participant.riotName,
      tag: participant.riotNameTag,
      champName: participant.champName,
      champNameEng: participant.champNameEng,
      level: participant.level,
      kda: `${participant.kill} / ${participant.death} / ${participant.assist}`,
      kdaRate: kdaRatio(participant.kill, participant.death, participant.assist),
      damage: participant.totalDamageChampions,
      damageTaken: participant.totalDamageTaken,
      visionScore: participant.visionScore,
      wards: participant.visionBought,
      items: [
        participant.item0,
        participant.item1,
        participant.item2,
        participant.item3,
        participant.item4,
        participant.item5,
        // participant.item6, // Trinket(와드 토템, 예언자의 렌즈, 파란 정찰 와드 등을 통칭)
      ],
      spells: [participant.summonerSpell1Key, participant.summonerSpell2Key],
      spellNames: [participant.summonerSpell1Name, participant.summonerSpell2Name],
      keystone: participant.keystoneIcon,
      keystoneName: participant.keystoneName,
      perk: participant.substyleIcon,
      perkName: participant.substyleName,
      killParticipation: totalTeamKills
        ? Number((((participant.kill + participant.assist) / totalTeamKills) * 100).toFixed(2))
        : 0,
    }));
  };

  const rawWin = participantData.filter((participant) => participant.gameResult === "승");
  const rawLose = participantData.filter((participant) => participant.gameResult === "패");

  const winParticipants = mapParticipantData(rawWin);
  const loseParticipants = mapParticipantData(rawLose);

  const allMapped = [...winParticipants, ...loseParticipants];
  const maxDamage = Math.max(...allMapped.map((p) => p.damage), 1);
  const maxDamageTaken = Math.max(...allMapped.map((p) => p.damageTaken), 1);

  // 팀 합계(합계 KDA + 딜 total) 및 팀 라벨
  const teamSummary = (participants: GameParticipant[]) => ({
    kills: participants.reduce((sum, p) => sum + p.kill, 0),
    deaths: participants.reduce((sum, p) => sum + p.death, 0),
    assists: participants.reduce((sum, p) => sum + p.assist, 0),
    damage: participants.reduce((sum, p) => sum + p.totalDamageChampions, 0),
  });
  const teamLabel = (color?: "red" | "blue") => (color === "red" ? "레드 팀" : "블루 팀");

  const winSummary = teamSummary(rawWin);
  const loseSummary = teamSummary(rawLose);
  const winLabel = teamLabel(rawWin[0]?.gameTeam);
  const loseLabel = teamLabel(rawLose[0]?.gameTeam);

  return (
    <>
      {/* PC (태블릿 이하는 유동형 모바일 표) */}
      <div className={`hidden ${wideClass} flex-col gap-2 min-w-0`}>
        <MatchDetailTable
          players={winParticipants}
          isWin
          maxDamage={maxDamage}
          maxDamageTaken={maxDamageTaken}
          teamLabel={winLabel}
          teamSummary={winSummary}
          meName={meName}
          meTag={meTag}
        />
        <MatchDetailTable
          players={loseParticipants}
          isWin={false}
          maxDamage={maxDamage}
          maxDamageTaken={maxDamageTaken}
          teamLabel={loseLabel}
          teamSummary={loseSummary}
          meName={meName}
          meTag={meTag}
        />
      </div>

      {/* 모바일 · 태블릿 */}
      <div className={`flex flex-col gap-2 ${narrowClass} min-w-0`}>
        <MatchDetailTableMobile
          players={winParticipants}
          isWin
          maxDamage={maxDamage}
          maxDamageTaken={maxDamageTaken}
          teamLabel={winLabel}
          teamSummary={winSummary}
          meName={meName}
          meTag={meTag}
        />
        <MatchDetailTableMobile
          players={loseParticipants}
          isWin={false}
          maxDamage={maxDamage}
          maxDamageTaken={maxDamageTaken}
          teamLabel={loseLabel}
          teamSummary={loseSummary}
          meName={meName}
          meTag={meTag}
        />
      </div>
    </>
  );
};

export default MatchDetail;
