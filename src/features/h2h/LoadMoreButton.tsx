import { MORE_BUTTON_CLASS } from "@/features/matchHistory/recordStyles";

interface Props {
  onClick: () => void;
  remaining: number;
}

const LoadMoreButton = ({ onClick, remaining }: Props) => (
  <button type="button" onClick={onClick} className={MORE_BUTTON_CLASS}>
    더보기 <span className="tabular-nums text-surface-muted">{remaining}</span>
  </button>
);

export default LoadMoreButton;
