import { useRouter } from "next/navigation";
import { confirmLeave } from "@/hooks/common/useLeaveWarning";
import useDebouncedRiotNameTag from "@/hooks/searchUserList/useDebouncedRiotNameTag";
import useUserSearchQuery from "@/hooks/searchUserList/useUserSearchQuery";
import { handleRiotNameSearch } from "@/utils/parseRiotSearch";
import { track } from "@/utils/analytics";

/**
 * 검색어와 길드 ID를 기반으로 유저 리스트를 조회하는 로직을 전담하는 훅
 * @param searchTerm 입력한 검색어
 * @param guildId 현재 선택된 디스코드 길드 ID
 */
const useUserSearchController = (searchTerm: string, guildId: string) => {
  const router = useRouter();
  const { debouncedTerm, isTyping, flushDebounce } = useDebouncedRiotNameTag(searchTerm);
  const { users, isLoading, isError } = useUserSearchQuery(
    isTyping ? { riotName: "", riotNameTag: "" } : debouncedTerm,
    guildId
  );

  // 검색 버튼 클릭 callback함수, 라우팅 처리 포함
  const handleSearchButtonClick = async () => {
    flushDebounce(searchTerm);

    const [riotName, riotNameTag] = handleRiotNameSearch(searchTerm);

    if (!riotName || !guildId || !confirmLeave()) {
      return;
    }

    track("summoner_searched");

    // 태그 없이 검색하면 SummonerSearchPage가 결과 1개일 때 태그까지 있는 주소로 넘긴다.
    const namePath = `/summoners/${encodeURIComponent(riotName)}`;
    router.push(riotNameTag ? `${namePath}/${encodeURIComponent(riotNameTag)}` : namePath);
  };

  return {
    users,
    isLoading,
    isError,
    handleSearchButtonClick,
  };
};

export default useUserSearchController;
