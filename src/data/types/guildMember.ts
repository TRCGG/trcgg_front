export const ROLES = [
  "userNormal",
  "userUploader",
  "guildManager",
  "adminNormal",
  "adminSuper",
] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_HIERARCHY: Record<Role, number> = {
  userNormal: 0,
  userUploader: 1,
  guildManager: 2,
  adminNormal: 3,
  adminSuper: 4,
};

export const hasMinRole = (role: string | undefined, minRole: Role): boolean => {
  if (!role || !(role in ROLE_HIERARCHY)) return false;
  return ROLE_HIERARCHY[role as Role] >= ROLE_HIERARCHY[minRole];
};

// 매니저 페이지 진입 가능 역할
export const canManageGuild = (role: string | undefined): boolean =>
  hasMinRole(role, "guildManager");

// 매니저가 부여/회수할 수 있는 역할 (그 외 역할은 고정)
export type AssignableRole = "userNormal" | "userUploader";

export interface DiscordMemberRoleItem {
  memberId: string;
  displayName: string;
  avatarUrl: string;
  role: string;
}

export interface GuildMembersResponse {
  status: string;
  message: string;
  data: DiscordMemberRoleItem[];
}

export interface UpdateMemberRoleData {
  memberId: string;
  guildId: string;
  role: string;
  changed: boolean;
}

export interface UpdateMemberRoleResponse {
  status: string;
  message: string;
  data: UpdateMemberRoleData;
}

export interface GuildDetail {
  id: string;
  name: string;
  languageCode: string;
  allowAllUploads: boolean;
  createDate: string;
  updateDate: string;
  isDeleted: boolean;
}

export interface GuildResponse {
  status: string;
  message: string;
  data: GuildDetail;
}

interface RoleMeta {
  label: string;
  textClass: string;
  bgClass: string;
}

export const ROLE_META: Record<string, RoleMeta> = {
  adminSuper: { label: "관리자", textClass: "text-yellow", bgClass: "bg-yellow/10" },
  adminNormal: { label: "관리자", textClass: "text-yellow", bgClass: "bg-yellow/10" },
  guildManager: { label: "매니저", textClass: "text-blueText", bgClass: "bg-blueText/10" },
  userUploader: { label: "업로더", textClass: "text-neonGreen", bgClass: "bg-neonGreen/10" },
  userNormal: { label: "일반", textClass: "text-primary2", bgClass: "bg-primary2/10" },
};

// 객체를 바로 조회하면 toString 같은 상속 속성도 걸려서 허용 목록으로 확인한다.
export const getRoleMeta = (role: string): RoleMeta =>
  (ROLES as readonly string[]).includes(role) ? ROLE_META[role] : ROLE_META.userNormal;

// 클랜원 상태 (1: 활성, 2: 비활성/탈퇴)
export type MemberStatus = "1" | "2";

export interface GuildMemberRow {
  playerCode: string;
  riotName: string;
  riotNameTag: string;
  status: MemberStatus;
  createDate: string;
  updateDate: string;
}

export interface MemberListResponse {
  status: string;
  message: string;
  data: GuildMemberRow[];
}

export interface SubAccountLink {
  guildId: string;
  subRiotName: string;
  subRiotNameTag: string;
  mainRiotName: string | null;
  mainRiotNameTag: string | null;
}

export interface SubAccountListResponse {
  status: string;
  message: string;
  data: SubAccountLink[];
}
