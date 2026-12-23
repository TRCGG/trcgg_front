import { CompetitionPosition, CompetitionSubPosition } from "@/data/types/competition";
import { positionLabel } from "@/features/competition/competitionMeta";

const DATE_FORMAT = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** KST 기준 'YYYY.MM.DD' */
export const formatDate = (iso: string): string => {
  const parts = Object.fromEntries(
    DATE_FORMAT.formatToParts(new Date(iso)).map(({ type, value }) => [type, value])
  );
  return `${parts.year}.${parts.month}.${parts.day}`;
};

export const subPositionText = (position: CompetitionSubPosition): string =>
  position === "ALL" ? "전체" : positionLabel(position as CompetitionPosition);

export const summonerPath = (riotName: string, riotTag: string): string =>
  `/summoners/${encodeURIComponent(riotName)}/${encodeURIComponent(riotTag)}`;
