import Modal from "@/components/modal/Modal";

interface Props {
  label: string;
  title: string;
  description: string;
  confirmLabel: string;
  pendingLabel?: string;
  isOpen: boolean;
  isPending?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const DangerConfirmDialog = ({
  label,
  title,
  description,
  confirmLabel,
  pendingLabel = confirmLabel,
  isOpen,
  isPending = false,
  onClose,
  onConfirm,
}: Props) => (
  <Modal label={label} isOpen={isOpen} onClose={onClose} animated>
    <div className="flex w-[min(300px,calc(100vw-64px))] flex-col gap-3 text-left sm:w-[380px]">
      <h2 className="text-base font-semibold text-redText">{title}</h2>
      <p className="text-[13px] leading-relaxed text-primary2">{description}</p>
      <div className="mt-1 flex items-center gap-2">
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          className="h-9 flex-1 rounded-xl border border-surface-cardBorder bg-surface-card text-[13px] text-primary2 disabled:opacity-40"
        >
          돌아가기
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isPending}
          className="h-9 flex-1 rounded-xl bg-redText text-[13px] font-semibold text-white transition-opacity hover:enabled:opacity-90 disabled:opacity-50"
        >
          {isPending ? pendingLabel : confirmLabel}
        </button>
      </div>
    </div>
  </Modal>
);

export default DangerConfirmDialog;
