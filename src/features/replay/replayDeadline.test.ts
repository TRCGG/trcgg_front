import { ReplayLog } from "@/data/types/replay";
import { isReplayDeleteClosed, replayDeleteDeadline } from "./replayDeadline";

const kst = (text: string) => new Date(`${text}+09:00`);
const uploadedAt = (text: string, gameType = "1"): ReplayLog => ({
  replayCode: "R1",
  fileName: "game.rofl",
  gameType,
  season: "2026",
  patchVersion: "16.24",
  createUser: "가람",
  guildId: "1",
  createDate: kst(text).toISOString(),
});

it.each([
  ["2026-12-16T05:00:00", "2026-12-16T10:00:00"],
  ["2026-12-16T06:00:00", "2026-12-16T10:00:00"],
  ["2026-12-16T06:00:01", "2026-12-17T10:00:00"],
  ["2026-12-16T23:00:00", "2026-12-17T10:00:00"],
])("%s에 올린 내전은 %s부터 지울 수 없다", (uploaded, deadline) => {
  const replay = uploadedAt(uploaded);
  expect(replayDeleteDeadline(replay)).toBe(kst(deadline).getTime());
  expect(isReplayDeleteClosed(replay, kst(deadline).getTime() - 1)).toBe(false);
  expect(isReplayDeleteClosed(replay, kst(deadline).getTime())).toBe(true);
});

it("스크림과 대회 경기에는 기한이 없다", () => {
  const replay = uploadedAt("2026-01-01T00:00:00", "2");
  expect(replayDeleteDeadline(replay)).toBeNull();
  expect(isReplayDeleteClosed(replay, kst("2026-12-16T00:00:00").getTime())).toBe(false);
});
