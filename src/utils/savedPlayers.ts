export interface SavedPlayer {
  riotName: string;
  riotTag: string;
}

const isSavedPlayer = (item: unknown): item is SavedPlayer => {
  if (typeof item !== "object" || item === null) return false;
  const { riotName, riotTag } = item as Partial<Record<keyof SavedPlayer, unknown>>;
  return typeof riotName === "string" && typeof riotTag === "string";
};

/** 저장된 목록에서 소환사가 아닌 값은 버린다. 하나라도 섞이면 그 화면 전체가 열리지 않는다. */
export const parseSavedPlayers = (stored: string): SavedPlayer[] => {
  const parsed: unknown = JSON.parse(stored);
  return Array.isArray(parsed) ? parsed.filter(isSavedPlayer) : [];
};
