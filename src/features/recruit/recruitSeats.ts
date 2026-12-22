import type { LanePosition } from "@/data/types/h2h";
import {
  RECRUIT_LANE_CAPACITY,
  RECRUIT_LANES,
  RECRUIT_WAIT_CAPACITY,
  RecruitDetail,
  RecruitEntry,
} from "@/data/types/recruit";
import { positionLabel } from "@/features/competition/competitionMeta";
import { totalCapacity } from "./recruitMeta";

/** 신청하려고 누른 자리 */
export interface JoinSeat {
  lane: LanePosition | null;
  isWait: boolean;
}

export interface LaneSeats {
  lane: LanePosition;
  /** 경기(10명 묶음)마다 그 라인에 앉은 사람 */
  matches: { teamNo: number; entries: RecruitEntry[] }[];
  wait: RecruitEntry[];
  filled: number;
  capacity: number;
  /** +를 둘 자리. 서버가 실제로 앉힐 자리와 같아야 한다. */
  joinAt: { teamNo: number } | "wait" | null;
}

export const seatedCount = (detail: RecruitDetail) =>
  detail.teams.reduce((sum, team) => sum + team.entries.length, 0);

const waiting = (detail: RecruitDetail) => detail.wait?.entries ?? [];

export const laneSeats = (detail: RecruitDetail, canJoin: boolean): LaneSeats[] => {
  const mine = detail.me.entry;
  return RECRUIT_LANES.map((lane) => {
    const matches = detail.teams.map(({ teamNo, entries }) => ({
      teamNo,
      entries: entries.filter((entry) => entry.lane === lane),
    }));
    const wait = waiting(detail).filter((entry) => entry.lane === lane);

    const joinAt = (): LaneSeats["joinAt"] => {
      if (!canJoin || mine?.lane === lane) return null;
      const vacant = matches.filter(({ entries }) => entries.length < RECRUIT_LANE_CAPACITY);
      // 백엔드는 라인을 바꿀 때 지금 있는 경기의 빈자리를 먼저 본다(planLaneChange).
      const match = vacant.find(({ teamNo }) => teamNo === mine?.teamNo) ?? vacant[0];
      if (match) return { teamNo: match.teamNo };
      // 이미 참가 중이면 대기로 내려갈 수 없다.
      if (mine && mine.teamNo !== null) return null;
      return wait.length < RECRUIT_LANE_CAPACITY ? "wait" : null;
    };

    return {
      lane,
      matches,
      wait,
      filled: matches.reduce((sum, { entries }) => sum + entries.length, 0),
      capacity: matches.length * RECRUIT_LANE_CAPACITY,
      joinAt: joinAt(),
    };
  });
};

export const freeSeats = (detail: RecruitDetail, canJoin: boolean) => {
  const entries = detail.teams.flatMap((team) => team.entries);
  const wait = waiting(detail);
  const capacity = totalCapacity(detail);
  const isFull = entries.length >= capacity;
  const joinable = canJoin && !detail.me.entry;
  const hasWait = detail.recruitType === "CUSTOM";
  return {
    entries,
    wait,
    capacity,
    hasWait,
    showWait: hasWait && (isFull || wait.length > 0),
    canJoinSeat: joinable && !isFull,
    canJoinWait: joinable && isFull && hasWait && wait.length < RECRUIT_WAIT_CAPACITY,
  };
};

/** 서폿 1자리 남았어요 / 3자리 남았어요 */
export const vacancyText = (detail: RecruitDetail) => {
  if (detail.isClosed) return "종료된 모집이에요";
  const left = totalCapacity(detail) - seatedCount(detail);
  if (left <= 0) return "정원이 다 찼어요";
  if (detail.positionMode === "LANE") {
    const open = laneSeats(detail, false).filter(({ filled, capacity }) => filled < capacity);
    if (open.length === 1) return `${positionLabel(open[0].lane)} ${left}자리 남았어요`;
  }
  return `${left}자리 남았어요`;
};
