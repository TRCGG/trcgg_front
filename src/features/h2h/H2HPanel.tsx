import { useMemo } from "react";
import useQueryParams from "@/hooks/navigation/useQueryParams";
import useShallowRouter from "@/hooks/navigation/useShallowRouter";
import { currentPathWithQuery } from "@/utils/urlPath";
import { useQuery } from "@tanstack/react-query";
import LoadErrorCard from "@/components/ui/LoadErrorCard";
import { isApiError } from "@/services/apiError";
import { FrequentOpponent, H2HCandidate, H2HDetail } from "@/data/types/h2h";
import { getFrequentOpponents, getH2HDetail } from "@/services/h2h";
import { STALE_TIME } from "@/constants/staleTime";
import H2HResultSkeleton from "./H2HResultSkeleton";
import H2HEmptyState from "./H2HEmptyState";
import H2HResultSection from "./H2HResultSection";

interface Props {
  riotName: string;
  riotTag: string;
  guildId?: string;
}

interface SelectedOpponent {
  riotName: string;
  riotNameTag?: string;
}

const isCandidateList = (
  data: H2HDetail | H2HCandidate[] | null | undefined
): data is H2HCandidate[] => Array.isArray(data);

const isH2HDetail = (data: H2HDetail | H2HCandidate[] | null | undefined): data is H2HDetail =>
  !!data && !Array.isArray(data) && "me" in data;

const buildVs = (o: SelectedOpponent) =>
  o.riotNameTag ? `${o.riotName}#${o.riotNameTag}` : o.riotName;

const BackToSearchButton = ({ onClick }: { onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex h-8 cursor-pointer items-center self-start rounded-lg px-2 text-[13px] text-surface-muted transition-colors hover:bg-surface-hoverBg hover:text-surface-heading"
  >
    ← 다시 검색
  </button>
);

const parseVs = (vs: string): SelectedOpponent => {
  const i = vs.indexOf("#");
  return i === -1 ? { riotName: vs } : { riotName: vs.slice(0, i), riotNameTag: vs.slice(i + 1) };
};

const H2HPanel = ({ riotName, riotTag, guildId }: Props) => {
  const { push } = useShallowRouter();
  const { params } = useQueryParams();
  const vsParam = params.get("vs");
  const opponent = useMemo<SelectedOpponent | null>(
    () => (vsParam ? parseVs(vsParam) : null),
    [vsParam]
  );

  const pushVs = (vs: string | null) => push(currentPathWithQuery({ rel: null, vs: vs || null }));

  const {
    data: frequentData,
    isLoading: isLoadingFrequent,
    isLoadingError: isFrequentError,
    refetch: refetchFrequent,
  } = useQuery<FrequentOpponent[]>({
    queryKey: ["h2hFrequent", guildId, riotName, riotTag],
    queryFn: () => getFrequentOpponents(guildId!, riotName, { riotNameTag: riotTag, limit: 12 }),
    staleTime: STALE_TIME.MINUTES_5,
    enabled: !!guildId && !!riotName && !opponent,
  });

  const {
    data: detailData,
    isLoading: isLoadingDetail,
    isFetching: isFetchingDetail,
    isLoadingError: isDetailError,
    error: detailError,
    refetch: refetchDetail,
  } = useQuery<H2HDetail | H2HCandidate[] | null>({
    queryKey: ["h2hDetail", guildId, riotName, riotTag, opponent],
    queryFn: () =>
      getH2HDetail(
        guildId!,
        { riotName, riotNameTag: riotTag },
        { riotName: opponent!.riotName, riotNameTag: opponent!.riotNameTag }
      ),
    staleTime: STALE_TIME.MINUTES_3,
    enabled: !!guildId && !!riotName && !!opponent,
  });

  const frequent = useMemo<FrequentOpponent[]>(() => frequentData ?? [], [frequentData]);

  const handleSelect = (o: SelectedOpponent) => pushVs(buildVs(o));

  const handleClear = () => pushVs(null);

  // 상대 미선택 → 빈 상태
  if (!opponent) {
    return (
      <H2HEmptyState
        frequent={frequent}
        isLoadingFrequent={isLoadingFrequent}
        onRetryFrequent={isFrequentError ? refetchFrequent : undefined}
        guildId={guildId}
        meName={riotName}
        meTag={riotTag}
        onSelect={handleSelect}
      />
    );
  }

  if (isLoadingDetail || isFetchingDetail) {
    return <H2HResultSkeleton />;
  }

  const detail = detailData;

  // 동명이인 후보 여러 명
  if (isCandidateList(detail)) {
    return (
      <div className="flex flex-col gap-4">
        <BackToSearchButton onClick={handleClear} />
        <div className="rounded-xl border border-surface-cardBorder bg-surface-card p-4">
          <div className="mb-3 text-sm text-surface-heading">
            여러 명의 후보가 있어요. 한 명을 선택해 주세요.
          </div>
          <div className="flex flex-col gap-2">
            {detail.map((c) => (
              <button
                key={c.playerCode}
                type="button"
                onClick={() => handleSelect({ riotName: c.riotName, riotNameTag: c.riotNameTag })}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-surface-rowLine bg-surface-rowHover px-3.5 py-2.5 text-left text-sm text-primary1 transition-colors hover:border-surface-hoverBorder hover:bg-surface-hoverBg"
              >
                <b>{c.riotName}</b>
                <span className="text-surface-muted">#{c.riotNameTag}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 정상 결과
  if (isH2HDetail(detail)) {
    return (
      <H2HResultSection
        data={detail}
        guildId={guildId}
        meName={riotName}
        meTag={riotTag}
        onSelect={handleSelect}
        onClear={handleClear}
      />
    );
  }

  // 없는 상대는 404로 온다
  if (isDetailError && !(isApiError(detailError) && detailError.status === 404)) {
    return (
      <div className="flex flex-col gap-4">
        <BackToSearchButton onClick={handleClear} />
        <LoadErrorCard message="상대전적을 불러오지 못했습니다." onRetry={refetchDetail} />
      </div>
    );
  }

  // 멤버 없음
  return (
    <div className="flex flex-col gap-4">
      <BackToSearchButton onClick={handleClear} />
      <div className="rounded-xl border border-surface-cardBorder bg-surface-card p-8 text-center text-surface-muted">
        <b className="text-surface-heading">
          {opponent.riotName}
          {opponent.riotNameTag ? `#${opponent.riotNameTag}` : ""}
        </b>
        <div className="mt-1.5 text-[13px]">상대를 찾을 수 없거나 함께한 기록이 없어요.</div>
      </div>
    </div>
  );
};

export default H2HPanel;
