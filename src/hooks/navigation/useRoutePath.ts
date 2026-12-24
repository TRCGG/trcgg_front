import { useRouter } from "next/router";

/** 지금 라우트의 경로. 동적 주소는 실제 값 대신 `/board/[postId]`처럼 나온다. */
const useRoutePath = () => useRouter().pathname;

export default useRoutePath;
