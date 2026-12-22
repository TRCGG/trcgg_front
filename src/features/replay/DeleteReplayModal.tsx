import Modal from "@/components/modal/Modal";
import { ButtonSpinner } from "@/features/clanManage/ClanUi";
import ReplayIcon from "./ReplayIcon";

interface Props {
  replayCode: string | null;
  isDeleting: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: (replayCode: string) => void;
}

const PANEL_CLASS =
  "relative w-[min(400px,calc(100vw-32px))] cursor-default rounded-2xl border border-surface-cardBorder bg-surface-card p-6 text-left shadow-[0_24px_48px_theme(colors.black/0.5)]";

const DeleteReplayModal = ({ replayCode, isDeleting, error, onCancel, onConfirm }: Props) => (
  <Modal
    label="리플레이 삭제"
    isOpen={replayCode !== null}
    onClose={() => !isDeleting && onCancel()}
    panelClassName={PANEL_CLASS}
    animated
  >
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-redText/10 text-redText">
          <ReplayIcon name="trash" className="h-5 w-5" />
        </span>
        <h3 className="text-[17px] font-semibold text-surface-heading">리플레이를 삭제할까요?</h3>
      </div>

      <p className="text-sm leading-relaxed text-surface-subtle">
        이 리플레이로 등록된 <span className="font-semibold text-redText">전적도 함께 삭제</span>
        되며, 되돌릴 수 없습니다.
      </p>

      {replayCode && (
        <div className="break-all rounded-lg border border-surface-chipBorder bg-surface-field px-3 py-2 font-mono text-xs text-surface-subtle">
          {replayCode}
        </div>
      )}

      {error && (
        <p role="alert" className="text-[13px] text-redText">
          {error}
        </p>
      )}

      <div className="mt-1 flex justify-end gap-2">
        <button
          type="button"
          disabled={isDeleting}
          onClick={onCancel}
          className="h-10 rounded-lg border border-surface-chipBorder px-4 text-sm text-surface-subtle transition-colors hover:enabled:border-surface-hoverBorder hover:enabled:bg-surface-hoverBg hover:enabled:text-surface-heading disabled:opacity-50"
        >
          취소
        </button>
        <button
          type="button"
          disabled={isDeleting}
          onClick={() => replayCode && onConfirm(replayCode)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-redText px-4 text-sm font-semibold text-white transition-opacity hover:enabled:opacity-90 disabled:opacity-60"
        >
          {isDeleting && <ButtonSpinner />}
          {isDeleting ? "삭제 중" : "삭제"}
        </button>
      </div>
    </div>
  </Modal>
);

export default DeleteReplayModal;
