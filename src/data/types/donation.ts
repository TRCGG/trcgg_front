export const DONATION_AMOUNT_MIN = 1_000;
export const DONATION_AMOUNT_MAX = 10_000_000;
export const DONATION_MESSAGE_MAX = 100;
export const DONATION_NAME_MAX = 20;
/** 승인 대기가 이만큼 쌓이면 백엔드가 새 후원을 429로 막는다. */
export const DONATION_PENDING_LIMIT = 3;

/** 최근 후원 조회 기간. recent30=최근 30일 */
export type DonationRecentPreset = "recent30";

export type DonationStatus = "pending" | "confirmed" | "rejected";

export interface DonationCreateInput {
  amount: number;
  message: string | null;
  /** 입금 대조용. 공개 응답에는 실리지 않는다. */
  depositorName: string;
  /** 익명이면 백엔드가 무시한다. */
  displayName: string | null;
  isAnonymous: boolean;
}

export interface DonationCreateResult {
  id: number;
  amount: number;
  status: DonationStatus;
  createDate: string;
}

/** 익명 후원은 합산하지 않고 건별로 한 줄씩 오며 displayName은 null이다. */
export interface DonationRankingItem {
  rank: number;
  displayName: string | null;
  isAnonymous: boolean;
  totalAmount: number;
  donationCount: number;
}

export interface DonationRecentItem {
  id: number;
  displayName: string | null;
  isAnonymous: boolean;
  amount: number;
  message: string | null;
  createDate: string;
}

export interface DonationResponse<T> {
  status: string;
  message: string;
  data: T;
}
