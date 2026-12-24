import { useEffect, useState } from "react";
import { RiotLinkView } from "@/data/types/me";
import useQueryParams from "@/hooks/navigation/useQueryParams";
import useShallowRouter from "@/hooks/navigation/useShallowRouter";

export const LINKED_QUERY = "linked";

/** 라이엇 연동을 막 마치고 돌아왔을 때만 태그 안내를 한 번 연다. */
const useLinkedCoachMark = (riotLink: RiotLinkView | null) => {
  const { params } = useQueryParams();
  const shallowRouter = useShallowRouter();
  const [isOpen, setIsOpen] = useState(false);
  const justLinked = params.get(LINKED_QUERY) === "1";

  useEffect(() => {
    if (!justLinked || !riotLink) return;
    setIsOpen(true);
    // 새로고침·뒤로 가기 때 다시 뜨지 않게 표시를 지운다.
    shallowRouter.replace("/me");
  }, [justLinked, riotLink, shallowRouter]);

  return { isOpen, close: () => setIsOpen(false) };
};

export default useLinkedCoachMark;
