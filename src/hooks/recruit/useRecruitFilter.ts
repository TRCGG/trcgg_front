import { useEffect } from "react";
import { RecruitType } from "@/data/types/recruit";
import useCurrentUrl from "@/hooks/navigation/useCurrentUrl";
import useQueryParams from "@/hooks/navigation/useQueryParams";
import useShallowRouter from "@/hooks/navigation/useShallowRouter";
import buildQuery from "@/utils/buildQuery";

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
  const url = useCurrentUrl();
  const { params } = useQueryParams();
  const { replace } = useShallowRouter();

  useEffect(() => {
    lastListPath = url;
  }, [url]);

  const filter: RecruitFilter = {
    tab: params.get("tab") === "closed" ? "closed" : "open",
    type: TYPES.find((type) => type === params.get("type")) ?? "ALL",
    onlyApplicable: params.get("applicable") === "1",
  };

  const setFilter = (change: Partial<RecruitFilter>) => {
    const next = { ...filter, ...change };
    const query = buildQuery({
      tab: next.tab === "closed" ? next.tab : undefined,
      type: next.type === "ALL" ? undefined : next.type,
      applicable: next.onlyApplicable ? "1" : undefined,
    });
    replace(`${LIST_PATH}${query}`);
  };

  return { ...filter, setFilter };
};

export default useRecruitFilter;
