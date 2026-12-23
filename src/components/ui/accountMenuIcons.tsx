/**
 * 계정 메뉴 아이콘(24×24 선 아이콘의 내부 도형). 디스코드 버튼 메뉴와 클랜 관리 사이드바가 같은 그림을 쓰도록 한곳에 둔다.
 * 마이페이지는 내 계정(원 안의 사람), 클랜 관리는 권한 관리(체크 방패), 로그아웃은 문 밖으로 나가는 화살표.
 */
export const ACCOUNT_MENU_ICONS = {
  me: (
    <>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="10" r="3.5" />
      <path d="M17.5 19.2a6 6 0 00-11 0" />
    </>
  ),
  clan: (
    <>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 01-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 011-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 011.52 0C14.51 3.81 17 5 19 5a1 1 0 011 1z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  switchClan: (
    <>
      <path d="M8 3L4 7l4 4" />
      <path d="M4 7h16" />
      <path d="M16 21l4-4-4-4" />
      <path d="M20 17H4" />
    </>
  ),
  replay: (
    <>
      <path d="M12 15V4" />
      <path d="M7.5 8.5L12 4l4.5 4.5" />
      <path d="M4 15v3a2 2 0 002 2h12a2 2 0 002-2v-3" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </>
  ),
};

export const ACCOUNT_ICON_PROPS = {
  "aria-hidden": true,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
