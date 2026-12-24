import LoadErrorCard from "@/components/ui/LoadErrorCard";
import TextCard from "@/components/ui/TextCard";
import { isRetryableError } from "@/services/apiError";
import { recruitErrorMessage } from "./recruitErrors";

interface Props {
  error: unknown;
  onRetry: () => void;
}

/** 삭제됐거나 권한이 없는 모집은 다시 불러와도 같으므로 버튼 없이 이유만 보여 준다. */
const RecruitLoadError = ({ error, onRetry }: Props) => {
  const message = recruitErrorMessage(error);
  return isRetryableError(error) ? (
    <LoadErrorCard message={message} onRetry={onRetry} className="mt-14" />
  ) : (
    <TextCard text={message} />
  );
};

export default RecruitLoadError;
