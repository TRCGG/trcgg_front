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

export interface RiotLinkView extends RiotLinkPositions {
  riotName: string;
  riotTag: string;
  verifiedDate: string;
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
}
