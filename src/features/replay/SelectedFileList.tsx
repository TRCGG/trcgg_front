import { EXCLUDE_LABEL, ExcludedFile } from "@/utils/replayUpload";
import ReplayIcon from "./ReplayIcon";
import { REPLAY_LIST, REPLAY_ROW_LINE } from "./replayStyles";

interface Props {
  files: File[];
  excluded: ExcludedFile[];
  disabled: boolean;
  onRemove: (index: number) => void;
  onRemoveExcluded: (index: number) => void;
  onClear: () => void;
}

const toMB = (bytes: number) => (bytes / 1024 / 1024).toFixed(1);

const RemoveButton = ({
  label,
  disabled,
  onClick,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-surface-muted transition-colors hover:enabled:bg-redText/10 hover:enabled:text-redText disabled:opacity-40"
  >
    <ReplayIcon name="close" className="h-3.5 w-3.5" strokeWidth={2.2} />
  </button>
);

const SelectedFileList = ({
  files,
  excluded,
  disabled,
  onRemove,
  onRemoveExcluded,
  onClear,
}: Props) => (
  <div>
    <div className="mb-2 flex items-center justify-between">
      <span className="text-[13px] font-semibold text-surface-subtle">
        선택한 파일 <span className="tabular-nums text-surface-muted">{files.length}</span>
      </span>
      <button
        type="button"
        disabled={disabled}
        onClick={onClear}
        className="text-xs text-surface-muted transition-colors hover:enabled:text-redText disabled:opacity-40"
      >
        모두 지우기
      </button>
    </div>
    <ul className={`max-h-[320px] ${REPLAY_LIST}`}>
      {files.map((file, index) => (
        <li
          key={file.name}
          className={`flex h-12 items-center gap-3 pl-3.5 pr-2 ${REPLAY_ROW_LINE}`}
        >
          <ReplayIcon name="file" className="h-4 w-4 shrink-0 text-surface-muted" />
          <span className="min-w-0 flex-1 truncate text-[13px] text-primary1" title={file.name}>
            {file.name}
          </span>
          <span className="shrink-0 text-xs tabular-nums text-surface-muted">
            {toMB(file.size)} MB
          </span>
          <RemoveButton
            label={`${file.name} 제거`}
            disabled={disabled}
            onClick={() => onRemove(index)}
          />
        </li>
      ))}
      {excluded.map((item, index) => (
        <li
          key={`excluded-${item.name}`}
          className={`flex h-12 items-center gap-3 pl-3.5 pr-2 ${REPLAY_ROW_LINE}`}
        >
          <ReplayIcon name="alert" className="h-4 w-4 shrink-0 text-redText" />
          <span
            className="min-w-0 flex-1 truncate text-[13px] text-surface-muted line-through"
            title={item.name}
          >
            {item.name}
          </span>
          <span className="shrink-0 text-xs text-redText">{EXCLUDE_LABEL[item.reason]}</span>
          <RemoveButton
            label={`${item.name} 제거`}
            disabled={disabled}
            onClick={() => onRemoveExcluded(index)}
          />
        </li>
      ))}
    </ul>
  </div>
);

export default SelectedFileList;
