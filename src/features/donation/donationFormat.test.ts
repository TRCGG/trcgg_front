import { TOSS_DONATION_ACCOUNT } from "@/constants/links";
import {
  currentKstMonth,
  formatAbsoluteTime,
  formatRelativeTime,
  formatWon,
  isWithinDay,
  shiftMonth,
  tossSendUrl,
} from "./donationFormat";

const kst = (text: string) => new Date(`${text}+09:00`);
const NOW = kst("2026-12-16T20:00:00").getTime();

it("달을 옮길 때 연도를 넘긴다", () => {
  expect(shiftMonth("2026-12", 1)).toBe("2027-01");
  expect(shiftMonth("2027-01", -1)).toBe("2026-12");
  expect(shiftMonth("2026-12", -12)).toBe("2025-12");
});

it("이번 달을 KST로 정한다", () => {
  expect(currentKstMonth(Date.parse("2026-12-31T14:59:59Z"))).toBe("2026-12");
  expect(currentKstMonth(Date.parse("2026-12-31T15:00:00Z"))).toBe("2027-01");
});

it.each([
  ["2026-12-16T19:59:30", "방금 전"],
  ["2026-12-16T19:01:00", "59분 전"],
  ["2026-12-15T20:30:00", "23시간 전"],
  ["2026-12-15T19:00:00", "어제"],
  ["2026-12-14T21:00:00", "2일 전"],
  ["2026-12-09T21:00:00", "12.09"],
])("%s은 %s", (text, label) => {
  expect(formatRelativeTime(kst(text).toISOString(), NOW)).toBe(label);
});

it("금액과 시각을 적는다", () => {
  expect(formatWon(1234567)).toBe("1,234,567원");
  expect(formatAbsoluteTime("2026-12-16T15:05:00Z")).toBe("2026.12.17 00:05");
});

it("24시간이 지나면 새 후원으로 보지 않는다", () => {
  expect(isWithinDay(kst("2026-12-15T20:00:01").toISOString(), NOW)).toBe(true);
  expect(isWithinDay(kst("2026-12-15T20:00:00").toISOString(), NOW)).toBe(false);
});

it("토스 송금 주소에 금액과 받을 계좌를 넣는다", () => {
  const url = tossSendUrl(5000);
  const params = new URLSearchParams(url.split("?")[1]);
  expect(url).toMatch(/^supertoss:\/\/send\?/);
  expect(Object.fromEntries(params)).toEqual({
    amount: "5000",
    bank: TOSS_DONATION_ACCOUNT.bank,
    accountNo: TOSS_DONATION_ACCOUNT.accountNo,
    origin: "qr",
  });
});
