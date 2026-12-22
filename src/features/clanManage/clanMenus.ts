export interface ClanMenu {
  label: string;
  href: string;
}

export interface ClanMenuSection {
  label: string;
  menus: ClanMenu[];
}

export const CLAN_MENU_SECTIONS: ClanMenuSection[] = [
  {
    label: "구성원",
    menus: [
      { label: "업로드 권한 관리", href: "/clan/upload" },
      { label: "클랜원 상태 관리", href: "/clan/status" },
      { label: "부계정 연결 관리", href: "/clan/sub-accounts" },
    ],
  },
  {
    label: "게임모집",
    menus: [{ label: "정기 내전 관리", href: "/clan/recruit-schedules" }],
  },
];

export const CLAN_MENUS = CLAN_MENU_SECTIONS.flatMap((section) => section.menus);
