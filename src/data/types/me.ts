import { CompetitionPosition, CompetitionSubPosition } from "@/data/types/competition";

// 백엔드 src/types/riotLink.ts와 1:1 대응. 날짜는 JSON을 거치며 문자열이 된다.

export interface MyPageResponse<T> {
  status: "success" | "error";
  message: string;
  data: T;
}

/** 포지션 규칙은 대회 신청서와 같다: 부포지션은 주포지션과 겹치지 않고, ALL은 단독으로만. */
export interface RiotLinkPositions {
  mainPosition: CompetitionPosition;
  subPositions: CompetitionSubPosition[];
}

export interface RiotIdInput {
  riotName: string;
  riotTag: string;
}

export interface RiotLinkView extends RiotLinkPositions, RiotIdInput {
  verifiedDate: string;
  /** 인증에 쓴 아이콘이 아니라 원래 프로필 아이콘. 예전 연동은 null일 수 있다. */
  profileIconId: number | null;
  /** 이 계정의 내전 기록. 이 계정이 든 리플이 저장되고 잠시 뒤 채워지며, 그전엔 null이고 부계정도 없다. */
  playerCode: string | null;
}

/** 연동 전 계정 확인 결과. 이름·태그는 Riot에 등록된 표기로 돌아온다. */
export interface RiotAccountLookup extends RiotIdInput {
  profileIconId: number;
  summonerLevel: number;
}

/** 아이콘 인증 대기. expiresDate가 지나면 verify가 404다. */
export interface RiotLinkChallenge extends RiotIdInput {
  iconId: number;
  /** 롤 클라이언트 아이콘 화면에 보이는 한국어 이름 */
  iconName: string;
  expiresDate: string;
}

export interface SubAccountView {
  /** 디코딩된 길드 ID(Base64 아님) */
  guildId: string;
  guildName: string;
  riotName: string;
  riotTag: string;
}

export interface MyProfile {
  /** 사이트 가입일(첫 디스코드 로그인 시각) */
  joinDate: string | null;
  riotLink: RiotLinkView | null;
  /** 연동 전이면 빈 배열이다. */
  subAccounts: SubAccountView[];
  /** 진행 중인 아이콘 인증. 연동돼 있어도 다른 계정으로 바꾸는 중이면 있고, 없거나 만료되면 null */
  pendingRiotLink: RiotLinkChallenge | null;
}
