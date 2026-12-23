// 백엔드 통계 SQL은 데스 0인 KDA를 9999로 내려준다. 정렬용 숫자는 그대로 두고 표시할 때만 바꾼다.
export const PERFECT_KDA = 9999;

const toNumber = (kda: string | number) => (typeof kda === "string" ? parseFloat(kda) : kda);

export const isPerfectKda = (kda: string | number) => toNumber(kda) >= PERFECT_KDA;

export const formatKda = (kda: string | number): string => {
  if (isPerfectKda(kda)) return "Perfect";
  if (typeof kda === "string") return kda;
  return Number.isFinite(kda) ? kda.toFixed(2) : "0.00";
};

export const kdaRatio = (kill: number, death: number, assist: number) => {
  if (death > 0) return (kill + assist) / death;
  return kill + assist > 0 ? Infinity : 0;
};
