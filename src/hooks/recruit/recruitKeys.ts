export const recruitKeys = {
  lists: (guildId: string) => ["recruits", guildId] as const,
  list: (guildId: string, status: "open" | "closed") => ["recruits", guildId, status] as const,
  detail: (guildId: string, recruitId: number | null) =>
    ["recruitDetail", guildId, recruitId] as const,
  logs: (guildId: string, recruitId: number | null) => ["recruitLogs", guildId, recruitId] as const,
  card: (guildId: string, recruitId: number, memberId: string | null) =>
    ["recruitEntryCard", guildId, recruitId, memberId] as const,
  schedules: (guildId: string) => ["recruitSchedules", guildId] as const,
};
