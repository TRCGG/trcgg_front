/**
 * React Query staleTime 단계. 쿼리마다 데이터가 바뀌는 빈도에 맞춰 이 중 하나를 고른다.
 * 단계를 늘리거나 값을 바꿀 때 여기만 고치면 된다.
 */
export const STALE_TIME = {
  SECONDS_15: 15 * 1000,
  SECONDS_30: 30 * 1000,
  MINUTE_1: 60 * 1000,
  MINUTES_3: 3 * 60 * 1000,
  MINUTES_5: 5 * 60 * 1000,
  MINUTES_10: 10 * 60 * 1000,
  HOUR_1: 60 * 60 * 1000,
  /** 배포 사이에 바뀌지 않는 정적 데이터(챔피언 목록 등) */
  FOREVER: Infinity,
} as const;
