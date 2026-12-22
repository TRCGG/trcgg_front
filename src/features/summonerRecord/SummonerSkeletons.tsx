import CardWithTitle from "@/components/ui/CardWithTitle";
import SkeletonBar from "@/components/ui/SkeletonBar";

const range = (count: number) => Array.from({ length: count }, (_, i) => i);

export const MatchListSkeleton = ({ count = 5 }: { count?: number }) => (
  <ul aria-busy="true" aria-label="최근 전적 불러오는 중" className="flex flex-col gap-2">
    {range(count).map((i) => (
      <li
        key={i}
        className="flex h-[92px] items-center gap-3 rounded-lg border border-l-[3px] border-surface-rowLine px-3"
      >
        <div className="flex w-10 shrink-0 flex-col items-center gap-1.5 sm:w-14">
          <SkeletonBar className="h-3.5 w-6" />
          <SkeletonBar className="h-3 w-9" />
        </div>
        <SkeletonBar className="h-12 w-12 shrink-0 rounded-lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <SkeletonBar className="h-3.5 w-24" />
          <SkeletonBar className="h-3 w-16" />
        </div>
        <div className="hidden gap-1 sm:flex">
          {range(6).map((slot) => (
            <SkeletonBar key={slot} className="h-7 w-7 rounded-md" />
          ))}
        </div>
      </li>
    ))}
  </ul>
);

export const RankListSkeleton = ({ count = 4 }: { count?: number }) => (
  <ul aria-busy="true" aria-label="불러오는 중" className="flex flex-col">
    {range(count).map((i) => (
      <li key={i} className="flex items-center gap-2.5 px-2 py-2">
        <SkeletonBar className="h-9 w-9 shrink-0 rounded-lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <SkeletonBar className="h-3.5 w-20" />
          <SkeletonBar className="h-3 w-28" />
        </div>
        <SkeletonBar className="h-3.5 w-10" />
      </li>
    ))}
  </ul>
);

export const ChampionRowsSkeleton = ({ count = 6 }: { count?: number }) => (
  <ul aria-busy="true" aria-label="챔피언 전적 불러오는 중" className="flex flex-col gap-0.5">
    {range(count).map((i) => (
      <li
        key={i}
        className="mb-0.5 flex break-inside-avoid items-center gap-3 rounded-lg px-2 py-2"
      >
        <SkeletonBar className="h-3.5 w-4 shrink-0" />
        <SkeletonBar className="h-10 w-10 shrink-0 rounded-lg" />
        <SkeletonBar className="h-3.5 w-20" />
        <div className="ml-auto flex items-center gap-6">
          <SkeletonBar className="hidden h-3 w-28 sm:block" />
          <SkeletonBar className="h-3.5 w-10" />
          <SkeletonBar className="h-3.5 w-10" />
        </div>
      </li>
    ))}
  </ul>
);

const ProfileHeroSkeleton = () => (
  <div className="flex flex-col gap-[18px] lg:flex-row lg:items-center lg:gap-8">
    <div className="flex min-w-0 flex-1 items-start gap-3.5 md:items-center md:gap-6">
      <SkeletonBar className="h-16 w-16 shrink-0 rounded-[24%] md:h-24 md:w-24" />
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <SkeletonBar className="h-6 w-40 md:h-8 md:w-56" />
        <SkeletonBar className="h-4 w-56 md:w-72" />
        <SkeletonBar className="mt-1 h-7 w-28 rounded-full" />
      </div>
    </div>
    <div className="flex h-[124px] w-full items-center gap-3 rounded-2xl border border-surface-cardBorder bg-surface-card px-4 md:px-[22px] lg:w-[420px] lg:shrink-0">
      <SkeletonBar className="h-[57px] w-[72px] shrink-0 rounded-xl" />
      <div className="flex flex-1 flex-col gap-2">
        <SkeletonBar className="h-3 w-14" />
        <SkeletonBar className="h-5 w-32" />
      </div>
    </div>
  </div>
);

/** 소환사 전적을 처음 받는 동안 보이는 화면. 실제 배치와 같은 자리에 막대를 둔다. */
export const SummonerPageSkeleton = () => (
  <main aria-busy="true" aria-label="전적 불러오는 중" className="mt-6 flex flex-col gap-3 md:mt-9">
    <ProfileHeroSkeleton />
    <div className="mt-3 flex gap-6 pb-3 pt-1 shadow-[inset_0_-1px_0_theme(colors.surface.rowLine)] md:mt-5">
      {range(4).map((i) => (
        <SkeletonBar key={i} className="h-4 w-12" />
      ))}
    </div>
    <div className="flex flex-col gap-3 md:flex-row">
      <div className="flex flex-col gap-3 md:w-[350px] md:shrink-0">
        <CardWithTitle title="모스트 픽" className="w-full">
          <RankListSkeleton />
        </CardWithTitle>
        <CardWithTitle title="포지션 승률">
          <RankListSkeleton count={5} />
        </CardWithTitle>
      </div>
      <CardWithTitle title="최근 전적" className="order-first w-full min-w-0 md:order-none">
        <MatchListSkeleton />
      </CardWithTitle>
    </div>
  </main>
);

// MatchDetail이 PC 표로 바뀌는 폭과 같아야 표로 넘어갈 때 높이가 튀지 않는다.
const TEAM_TABLE = {
  full: {
    head: "md:h-7",
    row: "md:h-[50px]",
    name: "md:w-24",
    items: "md:flex",
    bar: "md:block",
  },
  besideSidebar: {
    head: "min-[1120px]:h-7",
    row: "min-[1120px]:h-[50px]",
    name: "min-[1120px]:w-24",
    items: "min-[1120px]:flex",
    bar: "min-[1120px]:block",
  },
};

const TeamTableSkeleton = ({ wide }: { wide: typeof TEAM_TABLE.full }) => (
  <div className="overflow-hidden rounded-[10px] border border-surface-cardBorder bg-darkBg2">
    <div className="flex h-9 items-center gap-2.5 border-b border-surface-rowLine px-3">
      <SkeletonBar className="h-4 w-9" />
      <SkeletonBar className="h-3 w-12" />
      <SkeletonBar className="ml-auto h-3 w-24" />
    </div>
    <div className={`h-[23px] ${wide.head}`} />
    {range(5).map((i) => (
      <div
        key={i}
        className={`flex h-[52px] items-center gap-3 border-b border-surface-rowLine px-3 last:border-b-0 ${wide.row}`}
      >
        <SkeletonBar className="h-9 w-9 shrink-0 rounded-lg" />
        <SkeletonBar className={`h-3.5 w-20 ${wide.name}`} />
        <div className={`hidden gap-0.5 ${wide.items}`}>
          {range(6).map((slot) => (
            <SkeletonBar key={slot} className="h-5 w-5 rounded" />
          ))}
        </div>
        <SkeletonBar className="ml-auto h-3.5 w-14" />
        <SkeletonBar className={`hidden h-2 w-20 rounded-full ${wide.bar}`} />
        <SkeletonBar className={`hidden h-2 w-20 rounded-full ${wide.bar}`} />
      </div>
    ))}
  </div>
);

export const MatchDetailSkeleton = ({ besideSidebar = false }: { besideSidebar?: boolean }) => (
  <div aria-busy="true" aria-label="경기 상세 불러오는 중" className="flex flex-col gap-2 pt-1.5">
    <TeamTableSkeleton wide={besideSidebar ? TEAM_TABLE.besideSidebar : TEAM_TABLE.full} />
    <TeamTableSkeleton wide={besideSidebar ? TEAM_TABLE.besideSidebar : TEAM_TABLE.full} />
  </div>
);

const CompetitionCardSkeleton = () => (
  <div className="flex flex-col gap-3.5 rounded-xl border border-surface-cardBorder bg-surface-card p-4">
    <div className="flex items-center gap-2">
      <SkeletonBar className="h-4 w-36" />
      <SkeletonBar className="ml-auto h-5 w-12" />
    </div>
    <div className="flex items-center gap-2">
      <SkeletonBar className="h-[22px] w-[22px]" />
      <SkeletonBar className="h-3.5 w-24" />
    </div>
    <div className="h-px w-full bg-surface-tableHead" />
    <div className="flex">
      {range(4).map((i) => (
        <div key={i} className="flex flex-1 flex-col gap-1.5">
          <SkeletonBar className="h-3 w-8" />
          <SkeletonBar className="h-4 w-12" />
        </div>
      ))}
    </div>
    <div className="flex items-center gap-1.5">
      {range(5).map((i) => (
        <SkeletonBar key={i} className="h-[22px] w-[22px]" />
      ))}
    </div>
  </div>
);

export const CompetitionListSkeleton = () => (
  <div aria-busy="true" aria-label="대회 기록 불러오는 중" className="flex flex-col gap-3">
    <div className="flex items-center gap-2">
      <SkeletonBar className="h-10 w-44 rounded-lg" />
      <SkeletonBar className="ml-auto h-3.5 w-20" />
    </div>
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      {range(4).map((i) => (
        <CompetitionCardSkeleton key={i} />
      ))}
    </div>
  </div>
);
