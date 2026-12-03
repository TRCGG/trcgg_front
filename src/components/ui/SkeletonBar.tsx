/** 로딩 중 글자 자리를 채우는 막대. 폭·높이는 호출부에서 준다. */
const SkeletonBar = ({ className }: { className: string }) => (
  <span
    aria-hidden="true"
    className={`block animate-pulse rounded bg-white/[0.06] motion-reduce:animate-none ${className}`}
  />
);

export default SkeletonBar;
