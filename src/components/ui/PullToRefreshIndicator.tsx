interface Props {
  pull: number;
  progress: number;
  isDragging: boolean;
  isRefreshing: boolean;
}

/** 당긴 거리만큼 본문을 밀어 내리며 그 자리에 보이는 새로고침 표시 */
const PullToRefreshIndicator = ({ pull, progress, isDragging, isRefreshing }: Props) => (
  <div
    className={`flex items-center justify-center overflow-hidden ${
      isDragging ? "" : "transition-[height] duration-200 ease-out motion-reduce:transition-none"
    }`}
    style={{ height: pull }}
  >
    <span
      className={`grid h-9 w-9 place-items-center rounded-full border border-surface-toastBorder bg-surface-toast shadow-[0_8px_24px_theme(colors.black/0.45)] ${
        progress >= 1 || isRefreshing ? "text-blueText" : "text-surface-muted"
      }`}
      style={{ opacity: Math.max(progress, isRefreshing ? 1 : 0) }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`h-4 w-4 ${isRefreshing ? "animate-spin motion-reduce:animate-none" : ""}`}
        style={isRefreshing ? undefined : { transform: `rotate(${progress * 270}deg)` }}
      >
        <polyline points="23 4 23 10 17 10" />
        <polyline points="1 20 1 14 7 14" />
        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
      </svg>
    </span>
    <span className="sr-only" aria-live="polite">
      {isRefreshing ? "전적을 새로고침하는 중" : ""}
    </span>
  </div>
);

export default PullToRefreshIndicator;
