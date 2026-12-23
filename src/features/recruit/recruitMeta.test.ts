import { makeListItem } from "@/testUtils/recruit";
import {
  applyBlockReason,
  conditionLabel,
  formatLabels,
  prizeText,
  seatLabel,
  totalCapacity,
  typeLabel,
} from "./recruitMeta";

it("티어 조건을 범위·이상·이하로 적는다", () => {
  expect(conditionLabel({ minTier: "EMERALD", maxTier: "MASTER" })).toBe("에메랄드 ~ 마스터");
  expect(conditionLabel({ minTier: "GOLD", maxTier: "GOLD" })).toBe("골드");
  expect(conditionLabel({ minTier: "GOLD", maxTier: null })).toBe("골드 이상");
  expect(conditionLabel({ minTier: null, maxTier: "DIAMOND" })).toBe("다이아몬드 이하");
  expect(conditionLabel({ minTier: null, maxTier: null })).toBeNull();
});

it("유형마다 정원을 구한다", () => {
  const rules = { customSize: null, aramSize: null };
  expect(totalCapacity({ ...rules, recruitType: "CUSTOM", customSize: 40 })).toBe(40);
  expect(totalCapacity({ ...rules, recruitType: "CUSTOM" })).toBe(10);
  expect(totalCapacity({ ...rules, recruitType: "FLEX" })).toBe(5);
  expect(totalCapacity({ ...rules, recruitType: "ARAM", aramSize: 10 })).toBe(10);
});

it("유형마다 경기 방식을 적는다", () => {
  const custom = makeListItem({ customSize: 20 });
  expect(formatLabels(custom)).toEqual(["포지션 선택", "20명", "3판 2선", "피어리스"]);
  expect(formatLabels({ ...custom, recruitType: "FLEX" })).toEqual(["5인큐"]);
  expect(formatLabels({ ...custom, recruitType: "ARAM", aramSize: 10 })).toEqual(["10인 내전"]);
});

it("정기 내전이 올린 글은 정기라고 적는다", () => {
  expect(typeLabel({ recruitType: "CUSTOM", scheduleId: 3 })).toBe("정기 내전");
  expect(typeLabel({ recruitType: "FLEX", scheduleId: null })).toBe("자랭");
});

it("내 자리를 적고 대기면 대기라고 밝힌다", () => {
  expect(seatLabel({ teamNo: null, lane: null })).toBe("대기");
  expect(seatLabel({ teamNo: 1, lane: null })).toBe("참가");
  expect(seatLabel({ teamNo: null, lane: "MID" })).toBe(
    `대기 · ${seatLabel({ teamNo: 1, lane: "MID" })}`
  );
});

it("상품 정보가 한쪽만 있어도 문구를 만든다", () => {
  expect(prizeText({ item: null, giver: "구름" })).toEqual({
    item: "상품 있음",
    giver: "구름 님이 걸었어요",
  });
  expect(prizeText({ item: "치킨", giver: null })).toEqual({ item: "치킨", giver: null });
});

it("티어 때문에 막히면 필요한 티어를 알려 준다", () => {
  const condition = { minTier: "GOLD", maxTier: null } as const;
  expect(applyBlockReason({ applyBlock: "recruit-tier-not-eligible", condition })).toBe(
    "솔로랭크 골드 이상만 신청할 수 있어요"
  );
  expect(applyBlockReason({ applyBlock: null, condition })).toBeNull();
});
