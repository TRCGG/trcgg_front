import { useRouter } from "next/router";

const OPTIONS = { shallow: true, scroll: false };

/** 같은 페이지에서 쿼리만 바꿀 때 쓴다. 스크롤 위치를 그대로 둔다. */
const useShallowRouter = () => {
  const router = useRouter();
  return {
    push: (href: string) => {
      router.push(href, undefined, OPTIONS);
    },
    replace: (href: string) => {
      router.replace(href, undefined, OPTIONS);
    },
  };
};

export default useShallowRouter;
