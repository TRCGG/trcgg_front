// Next가 이 두 함수의 주소 변경을 useSearchParams에 반영한다.
const shallowRouter = {
  push: (href: string) => {
    // 같은 주소를 또 쌓으면 뒤로 가기를 눌러도 화면이 그대로다.
    const isSameUrl = new URL(href, window.location.href).href === window.location.href;
    if (!isSameUrl) window.history.pushState(null, "", href);
  },
  replace: (href: string) => window.history.replaceState(null, "", href),
};

/** 같은 페이지에서 쿼리만 바꿀 때 쓴다. 스크롤 위치를 그대로 둔다. */
const useShallowRouter = () => shallowRouter;

export default useShallowRouter;
