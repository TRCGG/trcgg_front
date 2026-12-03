/**
 * KDA 값에 따른 색상 클래스를 반환합니다.
 *
 * @param kda - KDA 값 (숫자 또는 문자열)
 * @returns Tailwind CSS 색상 클래스
 *
 * 색상 기준:
 * - 3 이하: text-primary2 (회색)
 * - 3 초과 5 이하: text-surface-heading (흰색)
 * - 5 초과: text-blueText (파랑)
 */
export const getKdaColor = (kda: string | number): string => {
  const kdaValue = typeof kda === "string" ? parseFloat(kda) : kda;

  if (Number.isNaN(kdaValue) || kdaValue <= 3) {
    return "text-primary2";
  }
  if (kdaValue <= 5) {
    return "text-surface-heading";
  }
  return "text-blueText";
};

/**
 * 승률 값에 따른 색상 클래스를 반환합니다.
 *
 * @param winRate - 승률 값 (숫자 또는 문자열, 퍼센트 기호 포함 가능)
 * @returns Tailwind CSS 색상 클래스
 *
 * 색상 기준:
 * - 50% 이하: text-primary2 (회색)
 * - 50% 초과 60% 미만: text-surface-heading (흰색)
 * - 60% 이상: text-blueText (파랑)
 */
export const getWinRateColor = (winRate: string | number): string => {
  const winRateValue = typeof winRate === "string" ? parseFloat(winRate.replace("%", "")) : winRate;

  if (Number.isNaN(winRateValue) || winRateValue <= 50) {
    return "text-primary2";
  }
  if (winRateValue < 60) {
    return "text-surface-heading";
  }
  return "text-blueText";
};
