export interface NavLeaf {
  href: string;
  label: string;
  match?: (pathname: string) => boolean;
}

export interface NavGroup {
  label: string;
  /** 메인탭을 누르면 가는 곳. 서브탭이 있으면 첫 서브탭이다. */
  href: string;
  match?: (pathname: string) => boolean;
  children: NavLeaf[];
}

const startsWithPath = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

export const NAV_GROUPS: NavGroup[] = [
  {
    // 홈(/)으로 보내지만 활성은 소환사 전적 페이지에서만 켠다.
    label: "전적",
    href: "/",
    match: (pathname) => startsWithPath(pathname, "/summoners"),
    children: [],
  },
  {
    label: "리더보드",
    href: "/leaderboard",
    match: (pathname) => startsWithPath(pathname, "/leaderboard"),
    children: [],
  },
  {
    label: "통계",
    href: "/champion",
    children: [
      { href: "/champion", label: "챔피언 분석" },
      { href: "/user", label: "유저 분석" },
    ],
  },
  {
    label: "대회",
    href: "/competitions",
    match: (pathname) => startsWithPath(pathname, "/competitions"),
    children: [],
  },
  {
    label: "게임모집",
    href: "/recruits",
    match: (pathname) => startsWithPath(pathname, "/recruits"),
    children: [],
  },
];

export const isLeafActive = (leaf: NavLeaf, pathname: string) =>
  leaf.match ? leaf.match(pathname) : startsWithPath(pathname, leaf.href);

export const isGroupActive = (group: NavGroup, pathname: string) =>
  group.match?.(pathname) || group.children.some((leaf) => isLeafActive(leaf, pathname));

export const findActiveGroup = (pathname: string) =>
  NAV_GROUPS.find((group) => isGroupActive(group, pathname)) ?? null;
