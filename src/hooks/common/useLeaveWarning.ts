import { useEffect } from "react";

const UNSAVED_MESSAGE = "저장하지 않은 내용이 사라집니다. 이 화면을 나갈까요?";
export const UPLOADING_MESSAGE =
  "리플레이를 올리는 중입니다. 지금 나가면 남은 파일이 올라가지 않을 수 있습니다. 나갈까요?";

interface Warning {
  message: string;
  /** 뒤로 가기를 거절했을 때 되돌릴 자리 */
  entry: { state: unknown; href: string; pathname: string };
}

const activeWarnings = new Set<Warning>();

/** 버튼으로 화면을 옮기기 전에 부른다. 경고할 내용이 없으면 묻지 않고 true를 준다. */
export const confirmLeave = (): boolean => {
  const [warning] = Array.from(activeWarnings);
  // eslint-disable-next-line no-alert -- 새로고침 경고도 브라우저 창이고, 이동을 멈추려면 답을 바로 받아야 한다
  return !warning || window.confirm(warning.message);
};

const linkLeavingPage = (e: MouseEvent): HTMLAnchorElement | null => {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
  if (!link || link.target === "_blank" || link.hasAttribute("download")) return null;
  // 다른 사이트로 가는 링크는 beforeunload가 묻는다.
  if (link.origin !== window.location.origin) return null;
  return link.pathname === window.location.pathname ? null : link;
};

const handlePopState = (e: PopStateEvent) => {
  const [warning] = Array.from(activeWarnings);
  if (!warning || window.location.pathname === warning.entry.pathname || confirmLeave()) return;
  // 주소는 이미 바뀐 뒤라, Next가 화면을 옮기지 못하게 막고 원래 주소를 다시 쌓는다.
  e.stopImmediatePropagation();
  window.history.pushState(warning.entry.state, "", warning.entry.href);
};

// 등록한 순서대로 불려서, 화면이 뜬 뒤에 등록하면 Next가 이미 화면을 옮긴 다음이다. 헤더가 이 파일을 불러와 항상 먼저 등록된다.
if (typeof window !== "undefined") window.addEventListener("popstate", handlePopState);

/** isActive인 동안 새로고침, 링크, 뒤로 가기로 화면을 떠나기 전에 묻는다. */
const useLeaveWarning = (isActive: boolean, message: string = UNSAVED_MESSAGE) => {
  useEffect(() => {
    if (!isActive) return undefined;
    const { href, pathname } = window.location;
    const warning = { message, entry: { state: window.history.state, href, pathname } };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    const handleClick = (e: MouseEvent) => {
      if (!linkLeavingPage(e) || confirmLeave()) return;
      e.preventDefault();
      e.stopPropagation();
    };
    activeWarnings.add(warning);
    window.addEventListener("beforeunload", handleBeforeUnload);
    // Link의 처리보다 먼저 받아야 이동을 막을 수 있다.
    document.addEventListener("click", handleClick, true);
    return () => {
      activeWarnings.delete(warning);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.removeEventListener("click", handleClick, true);
    };
  }, [isActive, message]);
};

export default useLeaveWarning;
