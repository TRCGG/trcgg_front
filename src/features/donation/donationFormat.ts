import { TOSS_DONATION_ACCOUNT } from "@/constants/links";

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** 랭킹을 넘겨 볼 수 있는 첫 달. 후원 기능을 연 달이다. */
export const DONATION_START_MONTH = "2026-12";

const pad2 = (n: number) => String(n).padStart(2, "0");

// 시각을 KST 벽시계로 옮긴 Date. getUTC*로 읽어야 KST 값이 나온다.
const toKst = (ms: number) => new Date(ms + KST_OFFSET_MS);

export const formatWon = (amount: number): string => `${amount.toLocaleString("ko-KR")}원`;

export const currentKstMonth = (now = Date.now()): string => {
  const kst = toKst(now);
  return `${kst.getUTCFullYear()}-${pad2(kst.getUTCMonth() + 1)}`;
};

/** start부터 end까지(양끝 포함) 'YYYY-MM' 목록. end가 start보다 앞이면 start 하나. */
export const monthsBetween = (start: string, end: string): string[] => {
  const months = [start];
  let [year, month] = start.split("-").map(Number);
  while (months[months.length - 1] < end) {
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
    months.push(`${year}-${pad2(month)}`);
  }
  return months;
};

export const formatMonthLabel = (month: string): string => {
  const [year, mon] = month.split("-");
  return `${year}년 ${mon}월`;
};

export const formatRelativeTime = (iso: string, now = Date.now()): string => {
  const ms = new Date(iso).getTime();
  const diff = now - ms;
  if (diff < MINUTE_MS) return "방금 전";
  if (diff < HOUR_MS) return `${Math.floor(diff / MINUTE_MS)}분 전`;
  if (diff < DAY_MS) return `${Math.floor(diff / HOUR_MS)}시간 전`;
  if (diff < 2 * DAY_MS) return "어제";
  if (diff < 7 * DAY_MS) return `${Math.floor(diff / DAY_MS)}일 전`;
  const kst = toKst(ms);
  return `${pad2(kst.getUTCMonth() + 1)}.${pad2(kst.getUTCDate())}`;
};

export const formatAbsoluteTime = (iso: string): string => {
  const kst = toKst(new Date(iso).getTime());
  return `${kst.getUTCFullYear()}.${pad2(kst.getUTCMonth() + 1)}.${pad2(kst.getUTCDate())} ${pad2(
    kst.getUTCHours()
  )}:${pad2(kst.getUTCMinutes())}`;
};

export const isWithinDay = (iso: string, now = Date.now()): boolean =>
  now - new Date(iso).getTime() < DAY_MS;

/** 토스 송금 화면을 금액까지 채워 여는 딥링크. QR 이미지가 담은 주소에 금액만 바꿔 넣는다. */
export const tossSendUrl = (amount: number): string => {
  const params = new URLSearchParams({
    amount: String(amount),
    bank: TOSS_DONATION_ACCOUNT.bank,
    accountNo: TOSS_DONATION_ACCOUNT.accountNo,
    origin: "qr",
  });
  return `supertoss://send?${params.toString()}`;
};
