import SkeletonBar from "@/components/ui/SkeletonBar";

const range = (count: number) => Array.from({ length: count }, (_, i) => i);

const CARD = "rounded-xl border border-surface-cardBorder bg-surface-card";

const SideSkeleton = ({ align }: { align: "left" | "right" }) => (
  <div
    className={`flex min-w-0 flex-1 items-center gap-2 sm:gap-4 ${
      align === "right" ? "flex-row-reverse" : ""
    }`}
  >
    <SkeletonBar className="h-11 w-11 shrink-0 rounded-xl sm:h-16 sm:w-16" />
    <div className={`flex min-w-0 flex-col gap-2 ${align === "right" ? "items-end" : ""}`}>
      <SkeletonBar className="h-4 w-20 sm:w-28" />
      <SkeletonBar className="h-3 w-12" />
    </div>
  </div>
);

/** 상대를 고른 뒤 맞대결 기록을 받는 동안 보이는 화면 */
const H2HResultSkeleton = () => (
  <div aria-busy="true" aria-label="상대전적 불러오는 중" className="flex w-full flex-col gap-3">
    <div className="flex justify-end">
      <SkeletonBar className="h-10 w-full max-w-[360px] rounded-lg" />
    </div>
    <div className={`flex items-center gap-4 p-4 sm:p-6 ${CARD}`}>
      <SideSkeleton align="left" />
      <SkeletonBar className="h-8 w-16 shrink-0 sm:w-24" />
      <SideSkeleton align="right" />
    </div>
    <SkeletonBar className="h-9 w-48 rounded-lg" />
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {range(2).map((i) => (
        <div key={i} className={`flex flex-col gap-3 p-4 ${CARD}`}>
          <SkeletonBar className="h-4 w-24" />
          {range(4).map((row) => (
            <SkeletonBar key={row} className="h-9 w-full rounded-lg" />
          ))}
        </div>
      ))}
    </div>
  </div>
);

export default H2HResultSkeleton;
