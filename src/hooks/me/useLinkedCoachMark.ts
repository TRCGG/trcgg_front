import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { RiotLinkView } from "@/data/types/me";

export const LINKED_QUERY = "linked";

/** 라이엇 연동을 막 마치고 돌아왔을 때만 태그 안내를 한 번 연다. */
const useLinkedCoachMark = (riotLink: RiotLinkView | null) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const justLinked = router.isReady && router.query[LINKED_QUERY] === "1";

  useEffect(() => {
    if (!justLinked || !riotLink) return;
    setIsOpen(true);
    // 새로고침·뒤로 가기 때 다시 뜨지 않게 표시를 지운다.
    router.replace("/me", undefined, { shallow: true });
  }, [justLinked, riotLink, router]);

  return { isOpen, close: () => setIsOpen(false) };
};

export default useLinkedCoachMark;
