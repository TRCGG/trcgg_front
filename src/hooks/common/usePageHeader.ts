import useGuildManagement from "@/hooks/auth/useGuildManagement";

/** 헤더는 app/providers.tsx의 SiteHeader가 그린다. 화면들이 같은 길드 값을 읽던 진입점이라 이름을 남겨 둔다. */
const usePageHeader = () => useGuildManagement();

export default usePageHeader;
