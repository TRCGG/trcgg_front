import SkeletonBar from "@/components/ui/SkeletonBar";

const ROW_COUNT = 5;
const ROW_KEYS = Array.from({ length: ROW_COUNT }, (_, i) => i);

const rowClass = (i: number) =>
  `flex h-[68px] items-center ${i === 0 ? "" : "border-t border-donation-rowLine"}`;

export const RankingSkeleton = () => (
  <ul aria-busy="true" aria-label="랭킹 불러오는 중" className="mt-2">
    {ROW_KEYS.map((i) => (
      <li key={i} className={`${rowClass(i)} gap-3`}>
        <SkeletonBar className="h-[26px] w-[26px] shrink-0 rounded-lg" />
        <div className="flex-1">
          <SkeletonBar className="h-4 w-24" />
          <SkeletonBar className="mt-2 h-3 w-8" />
        </div>
        <SkeletonBar className="h-4 w-16" />
      </li>
    ))}
  </ul>
);

export const RecentSkeleton = () => (
  <ul aria-busy="true" aria-label="최근 후원 불러오는 중" className="mt-2">
    {ROW_KEYS.map((i) => (
      <li key={i} className={`${rowClass(i)} gap-4`}>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <SkeletonBar className="h-4 w-20" />
            <SkeletonBar className="h-3 w-10" />
          </div>
          <SkeletonBar className="mt-2 h-3 w-40 max-w-full" />
        </div>
        <SkeletonBar className="h-4 w-16" />
      </li>
    ))}
  </ul>
);
