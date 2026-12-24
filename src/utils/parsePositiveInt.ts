/** 주소에서 읽은 번호. `-1`, `1.5`, `1e3`처럼 번호가 아닌 값은 null이다. */
const parsePositiveInt = (value: unknown): number | null => {
  const n = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : NaN;
  return Number.isSafeInteger(n) && n >= 1 ? n : null;
};

export default parsePositiveInt;
