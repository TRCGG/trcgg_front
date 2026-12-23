interface Props {
  pull: number;
  progress: number;
  isDragging: boolean;
  isRefreshing: boolean;
}

const RADIUS = 13;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
// 새로고침 중에는 원의 이 비율만큼만 그려 돌린다.
const SPINNER_ARC = 0.28;

/** 당긴 거리만큼 본문을 밀어 내리며 그 자리에 보이는 새로고침 표시 */
const PullToRefreshIndicator = ({ pull, progress, isDragging, isRefreshing }: Props) => {
  const isReady = progress >= 1 || isRefreshing;
  const arc = isRefreshing ? SPINNER_ARC : progress;
  const ease = isDragging
    ? ""
    : "transition-all duration-200 ease-out motion-reduce:transition-none";

  return (
    <div
      className={`flex items-center justify-center overflow-hidden ${
        isDragging ? "" : "transition-[height] duration-200 ease-out motion-reduce:transition-none"
      }`}
      style={{ height: pull }}
    >
      <span
        className={`relative grid h-9 w-9 place-items-center rounded-full bg-surface-toast shadow-[0_8px_24px_theme(colors.black/0.45)] ${ease}`}
        style={{
          opacity: isRefreshing ? 1 : Math.min(1, progress * 1.4),
          transform: `scale(${isRefreshing ? 1 : 0.7 + 0.3 * progress})`,
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 32 32"
          className={`absolute inset-0 h-full w-full -rotate-90 ${
            isRefreshing ? "animate-ptrSpin motion-reduce:animate-none" : ""
          }`}
        >
          <circle
            cx="16"
            cy="16"
            r={RADIUS}
            fill="none"
            strokeWidth={2}
            className="stroke-surface-chipBorder"
          />
          <circle
            cx="16"
            cy="16"
            r={RADIUS}
            fill="none"
            strokeWidth={2}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - arc)}
            className={`${isDragging ? "" : "transition-[stroke-dashoffset] duration-300 ease-out"} ${
              isReady ? "stroke-surface-accentText" : "stroke-surface-muted"
            }`}
          />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`h-3.5 w-3.5 transition-[transform,opacity,color] duration-200 ease-out motion-reduce:transition-none ${
            isReady ? "rotate-180 text-surface-accentText" : "rotate-0 text-surface-subtle"
          } ${isRefreshing ? "scale-50 opacity-0" : "opacity-100"}`}
        >
          <path d="M12 5v14M6 13l6 6 6-6" />
        </svg>
      </span>
      <span className="sr-only" aria-live="polite">
        {isRefreshing ? "전적을 새로고침하는 중" : ""}
      </span>
    </div>
  );
};

export default PullToRefreshIndicator;
