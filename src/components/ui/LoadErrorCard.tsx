import LoadError from "@/components/ui/LoadError";

interface Props {
  message: string;
  onRetry: () => void;
  className?: string;
}

const LoadErrorCard = ({ message, onRetry, className = "" }: Props) => (
  <div className={`rounded-xl border border-surface-cardBorder bg-surface-card ${className}`}>
    <LoadError message={message} onRetry={onRetry} />
  </div>
);

export default LoadErrorCard;
