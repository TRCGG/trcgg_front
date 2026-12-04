/**
 * 전체 전적 응답 타입 (Match Dashboard)
 *
 * @interface UserRecordResponse
 * @property {string} status - 응답 상태 (예: "success", "fail")
 * @property {string} message - 응답 메세지
 * @property {MatchDashboardData | MultiplePlayerInfo[]} data - 매치 대시보드 데이터 또는 여러 플레이어 정보 배열
 */
export interface UserRecordResponse {
  status: string;
  message: string;
  data: MatchDashboardData | MultiplePlayerInfo[];
}

/**
 * 여러 플레이어 검색 결과 정보
 *
 * @interface MultiplePlayerInfo
 * @property {string} playerCode - 플레이어 코드 (예: "PLR_000001")
 * @property {string} riotName - 라이엇 게임 이름
 * @property {string} riotNameTag - 라이엇 태그
 */
export interface MultiplePlayerInfo {
  playerCode: string;
  riotName: string;
  riotNameTag: string;
}

/**
 * 멤버 정보
 *
 * @interface MemberInfo
 * @property {string} playerCode - 플레이어 코드 (예: "PLR_000436")
 * @property {string} riotName - 라이엇 게임 이름
 * @property {string} riotNameTag - 라이엇 태그
 * @property {boolean} isMain - 메인 계정 여부
 * @property {string} guildId - 길드 ID
 * @property {string} createDate - 생성 날짜 (ISO format)
 * @property {string} updateDate - 수정 날짜 (ISO format)
 * @property {boolean} isDeleted - 삭제 여부
 */
export interface MemberInfo {
  playerCode: string;
  riotName: string;
  riotNameTag: string;
  isMain: boolean;
  guildId: string;
  createDate: string;
  updateDate: string;
  isDeleted: boolean;
}

/**
 * 매치 대시보드 데이터
 *
 * @interface MatchDashboardData
 * @property {MemberInfo} member - 멤버 정보
 * @property {SummaryStats} summary - 전체 전적 요약
 * @property {LineStats[]} lines - 포지션별 전적
 * @property {MostPickStats[]} mostPicks - 가장 많이 플레이한 챔피언
 * @property {SynergyStats[]} synergy - 함께 플레이한 유저 통계
 * @property {RiotRankView | null} rank - 연동 계정의 솔로랭크 티어
 */
export interface MatchDashboardData {
  member: MemberInfo;
  summary: SummaryStats;
  lines: LineStats[];
  mostPicks: MostPickStats[];
  synergy: SynergyStats[];
  /** 이 기록이 리플 puuid로 연동 계정과 이어졌을 때만 있다. 같은 라이엇 ID를 남이 다시 써도 옛 기록엔 붙지 않는다. */
  rank: RiotRankView | null;
}

/** GET /api/riot-link/rank. 사이트에 연동된 라이엇 ID가 아니면 data가 null이다(404 아님). */
export interface LinkedRankResponse {
  status: string;
  message: string;
  data: RiotRankView | null;
}

/** 백엔드 src/types/riotLink.ts의 RiotRankView. 날짜는 JSON을 거치며 문자열이 된다. */
export interface RiotRankView {
  /** 이번 시즌 배치 전이면 solo* 셋 다 null */
  soloTier: string | null;
  /** 마스터 이상은 null */
  soloDivision: string | null;
  soloLp: number | null;
  peakTier: string | null;
  peakAchievedDate: string | null;
  /** null이면 아직 티어를 못 가져왔다. 다음 매일 갱신(오전 8시)에서 채운다. */
  rankUpdateDate: string | null;
}

/**
 * 전체 전적 요약 통계
 *
 * @interface SummaryStats
 * @property {number} totalCount - 총 게임 수
 * @property {number} win - 승리 수
 * @property {number} lose - 패배 수
 * @property {string} winRate - 승률
 * @property {string} kda - KDA
 */
export interface SummaryStats {
  totalCount: number;
  win: number;
  lose: number;
  winRate: string;
  kda: string;
}

/**
 * 포지션별 전적 통계
 *
 * @interface LineStats
 * @property {"TOP" | "JUG" | "MID" | "ADC" | "SUP"} position - 포지션
 * @property {number} totalCount - 해당 포지션 총 게임 수
 * @property {number} win - 승리 수
 * @property {number} lose - 패배 수
 * @property {string} winRate - 승률
 * @property {string} kda - KDA
 */
export interface LineStats {
  position: "TOP" | "JUG" | "MID" | "ADC" | "SUP";
  totalCount: number;
  win: number;
  lose: number;
  winRate: string;
  kda: string;
}

/**
 * 모스트 픽 챔피언 통계
 *
 * @interface MostPickStats
 * @property {string} champName - 챔피언 이름 (한글)
 * @property {string} champNameEng - 챔피언 이름 (영문)
 * @property {number} totalCount - 플레이 횟수
 * @property {number} win - 승리 수
 * @property {number} lose - 패배 수
 * @property {string} winRate - 승률
 * @property {string} kda - KDA
 */
export interface MostPickStats {
  champName: string;
  champNameEng: string;
  totalCount: number;
  win: number;
  lose: number;
  winRate: string;
  kda: string;
}

export interface MostPicksData {
  mostPicks: MostPickStats[];
  /** 라인 비중 계산용. position 필터와 무관하게 전체 라인이 내려온다. */
  lines: LineStats[];
}

export interface MostPicksResponse {
  status: string;
  message: string;
  data: MostPicksData;
}

/**
 * 함께 플레이한 유저 통계
 *
 * @interface SynergyStats
 * @property {string} riotName - 라이엇 게임 이름
 * @property {string} riotNameTag - 라이엇 태그
 * @property {number} totalCount - 함께 플레이한 게임 수
 * @property {number} win - 승리 수
 * @property {number} lose - 패배 수
 * @property {string} winRate
 * @property {string} kda
 */
export interface SynergyStats {
  riotName: string;
  riotNameTag: string;
  totalCount: number;
  win: number;
  lose: number;
  winRate: string;
  kda: string;
}

/**
 * 최근 게임 전적 응답 타입
 *
 * @interface UserRecentRecordsResponse
 * @property {string} status - 응답 상태 (예: "success", "fail")
 * @property {string} message - 응답 메세지
 * @property {RecentGameRecord[]} data - 최근 게임 레코드 배열
 */
export interface UserRecentRecordsResponse {
  status: string;
  message: string;
  data: RecentGameRecord[];
}

/**
 * 최근 게임 레코드
 *
 * @interface RecentGameRecord
 */
export interface RecentGameRecord {
  gameId: string;
  season: string;
  createDate: string; // ISO format e.g. "2025-12-05T12:00:00.000Z"
  /** 1=일반내전/2=스크림/3=예선/4=본선 */
  gameType?: string;
  competitionId?: number | null;
  competitionName?: string | null;
  /** 대회 범위(competitionId 지정) 조회에서만 값이 찬다 — 그 밖에서는 null. */
  teamName?: string | null;
  opponentTeamName?: string | null;
  gameResult: "승" | "패";
  gameTeam: "red" | "blue";
  timePlayed: number;
  riotName: string;
  riotNameTag: string;
  champName: string;
  champNameEng: string;
  position: "TOP" | "JUG" | "MID" | "ADC" | "SUP";
  level: number;
  kill: number;
  death: number;
  assist: number;
  pentaKills: number;
  totalDamageChampions: number;
  totalDamageTaken: number;
  visionScore: number;
  visionBought: number;
  item0: number;
  item1: number;
  item2: number;
  item3: number;
  item4: number;
  item5: number;
  item6: number;
  summonerSpell1Key: string;
  summonerSpell1Name: string;
  summonerSpell2Key: string;
  summonerSpell2Name: string;
  keystoneIcon: string;
  keystoneName: string;
  substyleIcon: string;
  substyleName: string;
}

/**
 * 게임 결과 조회 응답 타입
 *
 * @interface GameRecordResponse
 * @property {string} status - 응답 상태 (예: "success", "fail")
 * @property {string} message - 응답 메세지
 * @property {GameParticipant[]} data - 게임 참가자 데이터 배열 (10명)
 */
export interface GameRecordResponse {
  status: string;
  message: string;
  data: GameParticipant[];
}

/**
 * 게임 참가자 정보
 *
 * @interface GameParticipant
 */
export interface GameParticipant {
  gameId: string;
  season: string;
  createDate: string; // ISO format e.g. "2025-01-15T10:30:00.000Z"
  gameResult: "승" | "패";
  gameTeam: "red" | "blue";
  timePlayed: number;

  riotName: string;
  riotNameTag: string;

  champName: string;
  champNameEng: string;
  position: "TOP" | "JUG" | "MID" | "ADC" | "SUP";
  level: number;

  kill: number;
  death: number;
  assist: number;
  pentaKills: number;
  totalDamageChampions: number;
  totalDamageTaken: number;
  visionScore: number;
  visionBought: number;

  item0: number;
  item1: number;
  item2: number;
  item3: number;
  item4: number;
  item5: number;
  item6: number;

  summonerSpell1Key: string;
  summonerSpell1Name: string;
  summonerSpell2Key: string;
  summonerSpell2Name: string;

  keystoneIcon: string;
  keystoneName: string;
  substyleIcon: string;
  substyleName: string;
}
