import { useEffect, useState } from "react";

/** 화면보다 긴 sticky 요소는 top을 음수로 내려, 위가 아니라 아래 끝을 화면 아래에 붙인다. */
const useStickyTop = <T extends HTMLElement>(offsetTop: number, offsetBottom: number) => {
  // 탭 전환으로 요소가 나중에 붙어도 측정을 시작하도록 ref 대신 state로 받는다.
  const [element, setElement] = useState<T | null>(null);
  const [top, setTop] = useState(offsetTop);

  useEffect(() => {
    if (!element) return undefined;

    const update = () =>
      setTop(Math.min(offsetTop, window.innerHeight - element.offsetHeight - offsetBottom));

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [element, offsetTop, offsetBottom]);

  return { ref: setElement, top };
};

export default useStickyTop;
