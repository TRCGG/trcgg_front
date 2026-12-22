interface Props {
  message: string;
  onRetry: () => void;
}

/** 목록 조회에 실패했을 때 빈 목록 문구 대신 보여 준다. */
const LoadError = ({ message, onRetry }: Props) => (
  <div role="alert" className="flex flex-col items-center gap-3 px-4 py-12 text-center">
    <p className="text-sm text-surface-muted">{message}</p>
    <button
      type="button"
      onClick={onRetry}
      className="h-9 rounded-lg border border-surface-chipBorder px-4 text-[13px] text-primary1 transition-colors hover:border-surface-hoverBorder hover:bg-surface-hoverBg focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText"
    >
      다시 시도
    </button>
  </div>
);

export default LoadError;
