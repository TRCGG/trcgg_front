import { ReplayLog } from "@/data/types/replay";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const KST_OFFSET_MS = 9 * HOUR_MS;
const CUTOFF_HOUR = 6;
const DELETE_GRACE_HOURS = 4;

/**
 * 이 시각부터 삭제할 수 없다. 올린 뒤 처음 오는 오전 6시(KST)에 집계되고 4시간 더 지울 수 있다.
 * 서버(mmrSchedule.ts)와 같은 규칙이다. 스크림·대회 경기는 기한이 없어 null.
 */
export const replayDeleteDeadline = (replay: ReplayLog): number | null => {
  if (replay.gameType !== "1") return null;
  const cutoffOffset = KST_OFFSET_MS - CUTOFF_HOUR * HOUR_MS;
  const uploadedAt = new Date(replay.createDate).getTime();
  const cutoff = Math.ceil((uploadedAt + cutoffOffset) / DAY_MS) * DAY_MS - cutoffOffset;
  return cutoff + DELETE_GRACE_HOURS * HOUR_MS;
};

export const isReplayDeleteClosed = (replay: ReplayLog, now: number) => {
  const deadline = replayDeleteDeadline(replay);
  return deadline !== null && now >= deadline;
};

export const DELETE_CLOSED_MESSAGE = "삭제 기한이 지나 삭제할 수 없습니다.";
