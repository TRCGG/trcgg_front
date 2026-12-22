import { unwrap } from "@/services/apiService";
import api from "@/services/index";
import buildQuery from "@/utils/buildQuery";
import type { LanePosition } from "@/data/types/h2h";
import {
  RecruitDetail,
  RecruitEntryCard,
  RecruitInput,
  RecruitListItem,
  RecruitLog,
  RecruitResponse,
  RecruitSchedule,
  RecruitScheduleInput,
} from "@/data/types/recruit";

const BASE = (guildId: string) => `/api/recruits/${guildId}`;
const SCHEDULE_BASE = (guildId: string) => `/api/recruit-schedules/${guildId}`;

const CLOSED_LIMIT = 50;

export const getRecruits = async (
  guildId: string,
  status: "open" | "closed"
): Promise<RecruitListItem[]> => {
  const query = buildQuery({ status, limit: status === "closed" ? CLOSED_LIMIT : undefined });
  return unwrap(api.get<RecruitResponse<RecruitListItem[]>>(`${BASE(guildId)}${query}`));
};

export const getRecruit = async (guildId: string, recruitId: number): Promise<RecruitDetail> =>
  unwrap(api.get<RecruitResponse<RecruitDetail>>(`${BASE(guildId)}/${recruitId}`));

export const createRecruit = async (guildId: string, body: RecruitInput): Promise<RecruitDetail> =>
  unwrap(api.post<RecruitResponse<RecruitDetail>>(BASE(guildId), body));

export const updateRecruit = async (
  guildId: string,
  recruitId: number,
  body: RecruitInput
): Promise<RecruitDetail> =>
  unwrap(api.patch<RecruitResponse<RecruitDetail>>(`${BASE(guildId)}/${recruitId}`, body));

export const removeRecruit = async (guildId: string, recruitId: number): Promise<{ id: number }> =>
  unwrap(api.delete<RecruitResponse<{ id: number }>>(`${BASE(guildId)}/${recruitId}`));

/** 라인은 포지션 선택 내전에서만 보낸다. 그 밖에서 보내면 400이다. */
export const applyRecruit = async (
  guildId: string,
  recruitId: number,
  lane: LanePosition | null
): Promise<RecruitDetail> =>
  unwrap(
    api.post<RecruitResponse<RecruitDetail>>(
      `${BASE(guildId)}/${recruitId}/entries`,
      lane ? { lane } : {}
    )
  );

/** memberId를 생략하면 내 신청, 넣으면 운영진이 그 사람 신청을 취소한다. */
export const cancelRecruitEntry = async (
  guildId: string,
  recruitId: number,
  body: { reason: string; memberId?: string }
): Promise<RecruitDetail> =>
  unwrap(
    api.post<RecruitResponse<RecruitDetail>>(`${BASE(guildId)}/${recruitId}/entries/cancel`, body)
  );

export const changeRecruitLane = async (
  guildId: string,
  recruitId: number,
  lane: LanePosition
): Promise<RecruitDetail> =>
  unwrap(
    api.patch<RecruitResponse<RecruitDetail>>(`${BASE(guildId)}/${recruitId}/entries/me`, { lane })
  );

export const getRecruitEntryCard = async (
  guildId: string,
  recruitId: number,
  memberId: string
): Promise<RecruitEntryCard> =>
  unwrap(
    api.get<RecruitResponse<RecruitEntryCard>>(
      `${BASE(guildId)}/${recruitId}/entries/${memberId}/card`
    )
  );

export const getRecruitLogs = async (guildId: string, recruitId: number): Promise<RecruitLog[]> =>
  unwrap(api.get<RecruitResponse<RecruitLog[]>>(`${BASE(guildId)}/${recruitId}/logs`));

export const getRecruitSchedules = async (guildId: string): Promise<RecruitSchedule[]> =>
  unwrap(api.get<RecruitResponse<RecruitSchedule[]>>(SCHEDULE_BASE(guildId)));

export const createRecruitSchedule = async (
  guildId: string,
  body: RecruitScheduleInput
): Promise<RecruitSchedule> =>
  unwrap(api.post<RecruitResponse<RecruitSchedule>>(SCHEDULE_BASE(guildId), body));

export const updateRecruitSchedule = async (
  guildId: string,
  scheduleId: number,
  body: Partial<RecruitScheduleInput> & { isActive?: boolean }
): Promise<RecruitSchedule> =>
  unwrap(
    api.patch<RecruitResponse<RecruitSchedule>>(`${SCHEDULE_BASE(guildId)}/${scheduleId}`, body)
  );

export const removeRecruitSchedule = async (
  guildId: string,
  scheduleId: number
): Promise<{ id: number }> =>
  unwrap(api.delete<RecruitResponse<{ id: number }>>(`${SCHEDULE_BASE(guildId)}/${scheduleId}`));
