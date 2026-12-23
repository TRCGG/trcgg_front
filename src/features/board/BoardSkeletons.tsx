import SkeletonBar from "@/components/ui/SkeletonBar";

const range = (count: number) => Array.from({ length: count }, (_, i) => i);

const BODY_LINE_WIDTHS = ["w-full", "w-11/12", "w-full", "w-4/5", "w-full", "w-2/3"];

/** 게시판 글 목록(PostListPlain)과 같은 행 배치 */
export const PostListSkeleton = ({ count = 8 }: { count?: number }) => (
  <div
    aria-busy="true"
    aria-label="글 목록 불러오는 중"
    className="border-t border-surface-chipBorder"
  >
    {range(count).map((i) => (
      <div
        key={i}
        className="flex items-center gap-[18px] border-b border-board-rowLine px-1.5 py-[15px] sm:py-[17px]"
      >
        <SkeletonBar className="hidden h-3.5 w-12 shrink-0 sm:block" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <SkeletonBar className="h-4 w-3/5" />
          <SkeletonBar className="h-3 w-24 sm:hidden" />
        </div>
        <SkeletonBar className="hidden h-3.5 w-20 shrink-0 sm:block" />
      </div>
    ))}
  </div>
);

/** 글 상세: 제목·메타·본문 */
export const PostDetailSkeleton = () => (
  <div aria-busy="true" aria-label="글 불러오는 중" className="flex flex-col">
    <SkeletonBar className="mb-3 h-7 w-3/4 sm:h-8" />
    <SkeletonBar className="mb-8 h-3.5 w-40" />
    <div className="flex flex-col gap-3 border-t border-surface-chipBorder pt-8">
      {BODY_LINE_WIDTHS.map((width, i) => (
        // eslint-disable-next-line react/no-array-index-key -- 순서가 바뀌지 않는 고정 장식 줄
        <SkeletonBar key={i} className={`h-4 ${width}`} />
      ))}
    </div>
  </div>
);

/** 글쓰기·수정 에디터 */
export const PostEditorSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="에디터 불러오는 중"
    className="mx-auto flex max-w-[900px] flex-col gap-4"
  >
    <SkeletonBar className="h-8 w-32" />
    <div className="flex flex-col gap-3 border-t border-surface-chipBorder pt-5">
      <SkeletonBar className="h-10 w-full rounded" />
      <SkeletonBar className="h-10 w-1/2 rounded" />
      <SkeletonBar className="h-[380px] w-full rounded" />
    </div>
  </div>
);
