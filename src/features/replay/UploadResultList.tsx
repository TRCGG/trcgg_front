import { ReplayUploadData } from "@/data/types/replay";
import { failReasonLabel } from "@/utils/replayUpload";
import ReplayIcon from "./ReplayIcon";
import { REPLAY_LIST, REPLAY_ROW_LINE } from "./replayStyles";

const ROW = `flex h-11 items-center gap-3 px-3.5 ${REPLAY_ROW_LINE}`;

const UploadResultList = ({ result }: { result: ReplayUploadData }) => {
  const { succeeded, failed } = result;
  if (succeeded.length + failed.length === 0) return null;

  return (
    <div>
      <div className="mb-2 flex items-center gap-3 text-[13px] font-semibold">
        <span className="text-surface-subtle">업로드 결과</span>
        {succeeded.length > 0 && (
          <span className="text-surface-success">성공 {succeeded.length}</span>
        )}
        {failed.length > 0 && <span className="text-redText">실패 {failed.length}</span>}
      </div>
      <ul className={`max-h-[280px] ${REPLAY_LIST}`}>
        {failed.map((item) => (
          <li key={`failed-${item.fileName}`} className={ROW}>
            <ReplayIcon name="close" className="h-4 w-4 shrink-0 text-redText" strokeWidth={2.4} />
            <span
              className="min-w-0 flex-1 truncate text-[13px] text-primary1"
              title={item.fileName}
            >
              {item.fileName}
            </span>
            <span className="shrink-0 text-xs text-redText">{failReasonLabel(item.reason)}</span>
          </li>
        ))}
        {succeeded.map((item) => (
          <li key={item.replayCode} className={ROW}>
            <ReplayIcon
              name="check"
              className="h-4 w-4 shrink-0 text-surface-success"
              strokeWidth={2.4}
            />
            <span
              className="min-w-0 flex-1 truncate text-[13px] text-primary1"
              title={item.fileName}
            >
              {item.fileName}
            </span>
            <span className="shrink-0 font-mono text-xs text-surface-muted">{item.replayCode}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default UploadResultList;
