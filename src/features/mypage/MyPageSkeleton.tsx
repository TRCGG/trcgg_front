import SkeletonBar from "@/components/ui/SkeletonBar";

const CardSkeleton = () => (
  <div
    aria-hidden="true"
    className="rounded-[14px] border border-surface-cardBorder bg-surface-card px-6 py-[22px]"
  >
    <SkeletonBar className="h-4 w-16" />
    <div className="mt-6 space-y-6">
      <SkeletonBar className="h-4 w-full" />
      <SkeletonBar className="h-4 w-3/4" />
      <SkeletonBar className="h-9 w-full rounded-lg" />
    </div>
  </div>
);

const MyPageSkeleton = () => (
  <div aria-busy="true" aria-label="마이페이지 불러오는 중">
    <div className="mb-4 rounded-[14px] border border-surface-cardBorder bg-surface-card px-6 pt-6">
      <div className="flex items-center gap-5 pb-6">
        <SkeletonBar className="h-[72px] w-[72px] shrink-0 rounded-full" />
        <div>
          <SkeletonBar className="h-7 w-36" />
          <SkeletonBar className="mt-3 h-8 w-32 rounded-full" />
        </div>
      </div>
      <div className="flex gap-10 border-t border-surface-rowLine py-4">
        <SkeletonBar className="h-4 w-36" />
        <SkeletonBar className="h-4 w-36" />
      </div>
    </div>
    <div className="grid gap-4 md:grid-cols-2">
      <CardSkeleton />
      <CardSkeleton />
    </div>
  </div>
);

export default MyPageSkeleton;
