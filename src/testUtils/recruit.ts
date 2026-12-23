import { RecruitDetail, RecruitEntry, RecruitListItem, RecruitTeam } from "@/data/types/recruit";

export const makeEntry = (
  entryId: number,
  overrides: Partial<RecruitEntry> = {}
): RecruitEntry => ({
  entryId,
  order: entryId,
  memberId: `member-${entryId}`,
  displayName: `참가자${entryId}`,
  avatarUrl: null,
  riotName: null,
  riotTag: null,
  soloTier: null,
  soloDivision: null,
  lane: null,
  mainPosition: null,
  applyDate: "2026-12-16T03:00:00.000Z",
  isMe: false,
  timeConflicts: [],
  ...overrides,
});

export const makeTeam = (teamNo: number, entries: RecruitEntry[] = []): RecruitTeam => ({
  teamNo,
  isFull: entries.length >= 10,
  entries,
});

const RULES = {
  recruitType: "CUSTOM",
  positionMode: "LANE",
  series: "BO3",
  banPick: "FEARLESS",
  aramSize: null,
  customSize: 10,
  condition: { minTier: null, maxTier: null },
  prize: null,
} as const;

const BASE = {
  ...RULES,
  id: 1,
  title: "수요일 내전",
  scheduleId: null,
  startMode: "TIME",
  startDate: "2026-12-16T12:00:00.000Z",
  closeDate: "2026-12-16T18:00:00.000Z",
  isClosed: false,
  status: "OPEN",
  confirmDate: null,
  endMatchId: null,
} as const;

/** 2026-12-16(수) 21:00에 시작하는 10인 포지션 선택 내전. 신청자는 없다. */
export const makeDetail = (overrides: Partial<RecruitDetail> = {}): RecruitDetail => ({
  ...BASE,
  createdBy: { memberId: "host", displayName: "주최자" },
  teams: [makeTeam(1)],
  wait: null,
  cancels: [],
  me: { entry: null, canEdit: false, canCancelOthers: false },
  lockedFields: [],
  ...overrides,
});

export const makeListItem = (overrides: Partial<RecruitListItem> = {}): RecruitListItem => ({
  ...BASE,
  entryCount: 0,
  waitCount: 0,
  fullTeamCount: 0,
  capacity: 10,
  myEntry: null,
  myTimeConflicts: [],
  applyBlock: null,
  ...overrides,
});
