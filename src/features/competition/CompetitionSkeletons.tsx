import SkeletonBar from "@/components/ui/SkeletonBar";

const range = (count: number) => Array.from({ length: count }, (_, i) => i);

const CARD = "rounded-xl border border-surface-cardBorder bg-surface-card";

const TabRowSkeleton = ({ count }: { count: number }) => (
  <div className="flex items-center gap-6 border-b border-surface-rowLine pb-3 pt-1">
    {range(count).map((i) => (
      <SkeletonBar key={i} className="h-4 w-14" />
    ))}
  </div>
);

const CompetitionCardSkeleton = () => (
  <div className={`flex items-center gap-4 px-4 py-4 sm:gap-5 sm:px-5 ${CARD}`}>
    <SkeletonBar className="hidden h-14 w-14 shrink-0 rounded sm:block" />
    <div className="flex min-w-0 flex-1 flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <SkeletonBar className="h-5 w-40" />
        <SkeletonBar className="h-5 w-12" />
      </div>
      <SkeletonBar className="h-3 w-56" />
    </div>
    <SkeletonBar className="h-9 w-20 shrink-0 rounded-lg" />
  </div>
);

/** 대회 목록 */
export const CompetitionListSkeleton = () => (
  <div aria-busy="true" aria-label="대회 목록 불러오는 중" className="flex flex-col gap-4">
    <div className="flex items-center gap-2">
      <SkeletonBar className="h-10 w-64 rounded-lg" />
      <SkeletonBar className="ml-auto h-3.5 w-12" />
    </div>
    <div className="flex flex-col gap-2.5">
      {range(4).map((i) => (
        <CompetitionCardSkeleton key={i} />
      ))}
    </div>
  </div>
);

const RowListSkeleton = ({ count = 5 }: { count?: number }) => (
  <div className="flex flex-col gap-2">
    {range(count).map((i) => (
      <div key={i} className={`flex h-14 items-center gap-3 px-4 ${CARD}`}>
        <SkeletonBar className="h-4 w-10" />
        <SkeletonBar className="h-4 w-32" />
        <SkeletonBar className="ml-auto h-4 w-20" />
      </div>
    ))}
  </div>
);

/** 대회 현황판: 헤더 카드 + 탭 + 목록 */
export const CompetitionBoardSkeleton = () => (
  <div aria-busy="true" aria-label="대회 불러오는 중" className="flex flex-col gap-4">
    <div className={`flex items-center gap-5 p-5 ${CARD}`}>
      <SkeletonBar className="hidden h-16 w-16 shrink-0 rounded sm:block" />
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <SkeletonBar className="h-6 w-48" />
        <SkeletonBar className="h-3 w-64" />
      </div>
    </div>
    <TabRowSkeleton count={4} />
    <RowListSkeleton />
  </div>
);

/** 현황판 통계 탭의 챔피언 Top 5 격자 */
export const ChampionGridSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="챔피언 불러오는 중"
    className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
  >
    {range(5).map((i) => (
      <div
        key={i}
        className="flex flex-col items-center gap-2 border-b border-r border-surface-cardBorder px-3 py-4 last:border-r-0"
      >
        <SkeletonBar className="h-12 w-12 rounded-md" />
        <SkeletonBar className="h-3.5 w-14" />
        <SkeletonBar className="h-3 w-20" />
        <SkeletonBar className="h-3 w-12" />
      </div>
    ))}
  </div>
);

/** 현황판 통계 탭 */
export const CompetitionStatsSkeleton = () => (
  <div aria-busy="true" aria-label="통계 불러오는 중" className="flex flex-col gap-4">
    <div className={`overflow-hidden ${CARD}`}>
      <div className="border-b border-surface-cardBorder px-4 py-3">
        <SkeletonBar className="h-4 w-28" />
      </div>
      {range(6).map((i) => (
        <div
          key={i}
          className="flex h-12 items-center gap-3 border-b border-surface-rowLine px-4 last:border-b-0"
        >
          <SkeletonBar className="h-3.5 w-4" />
          <SkeletonBar className="h-3.5 w-28" />
          <SkeletonBar className="ml-auto h-3.5 w-16" />
          <SkeletonBar className="h-3.5 w-12" />
        </div>
      ))}
    </div>
    <div className={`overflow-hidden ${CARD}`}>
      <div className="border-b border-surface-cardBorder px-4 py-3">
        <SkeletonBar className="h-4 w-32" />
      </div>
      <ChampionGridSkeleton />
    </div>
  </div>
);

/** 참가 신청 폼 */
export const ApplyFormSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="신청서 불러오는 중"
    className={`flex flex-col gap-5 p-5 ${CARD}`}
  >
    {range(3).map((i) => (
      <div key={i} className="flex flex-col gap-2">
        <SkeletonBar className="h-3.5 w-20" />
        <SkeletonBar className="h-10 w-full rounded-lg" />
      </div>
    ))}
    <SkeletonBar className="ml-auto h-10 w-28 rounded-lg" />
  </div>
);

/** 신청 관리: 상태 탭 + 신청 행 */
export const ApplicationListSkeleton = () => (
  <div aria-busy="true" aria-label="신청 목록 불러오는 중" className="flex flex-col gap-4">
    <TabRowSkeleton count={3} />
    <RowListSkeleton count={6} />
  </div>
);

/** 로스터 편성: 신청자 풀 + 팀 카드 */
export const RosterSkeleton = () => (
  <div aria-busy="true" aria-label="로스터 불러오는 중" className="flex flex-col gap-4">
    <div className={`flex flex-wrap gap-2 p-4 ${CARD}`}>
      {range(8).map((i) => (
        <SkeletonBar key={i} className="h-8 w-24 rounded-lg" />
      ))}
    </div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {range(3).map((i) => (
        <div key={i} className={`flex flex-col gap-3 p-4 ${CARD}`}>
          <SkeletonBar className="h-4 w-20" />
          {range(5).map((slot) => (
            <SkeletonBar key={slot} className="h-9 w-full rounded-lg" />
          ))}
        </div>
      ))}
    </div>
  </div>
);
