import { useEffect } from "react";
import { useRouter } from "next/router";
import { RecruitType } from "@/data/types/recruit";

export type RecruitTab = "open" | "closed";
export type RecruitTypeFilter = RecruitType | "ALL";

interface RecruitFilter {
  tab: RecruitTab;
  type: RecruitTypeFilter;
  onlyApplicable: boolean;
}

const TYPES: RecruitType[] = ["CUSTOM", "FLEX", "ARAM"];
const LIST_PATH = "/recruits";

let lastListPath = LIST_PATH;

/** 상세의 '게임모집' 링크가 마지막에 보던 필터로 돌아가게 한다. */
export const recruitListPath = () => lastListPath;

/** 상세에 다녀와도 남도록 필터를 주소에 둔다. */
const useRecruitFilter = () => {
  const { query, asPath, replace } = useRouter();

  useEffect(() => {
    lastListPath = asPath;
  }, [asPath]);

  const filter: RecruitFilter = {
    tab: query.tab === "closed" ? "closed" : "open",
    type: TYPES.find((type) => type === query.type) ?? "ALL",
    onlyApplicable: query.applicable === "1",
  };

  const setFilter = (change: Partial<RecruitFilter>) => {
    const next = { ...filter, ...change };
    replace(
      {
        pathname: LIST_PATH,
        query: {
          ...(next.tab === "closed" && { tab: next.tab }),
          ...(next.type !== "ALL" && { type: next.type }),
          ...(next.onlyApplicable && { applicable: "1" }),
        },
      },
      undefined,
      { shallow: true, scroll: false }
    );
  };

  return { ...filter, setFilter };
};

export default useRecruitFilter;
