import { ReactNode } from "react";
import Modal from "@/components/modal/Modal";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  onCancel: () => void;
  children: ReactNode;
  /** 취소 버튼 오른쪽에 붙는 동작 버튼들 */
  actions: ReactNode;
}

const PANEL_CLASS =
  "relative w-[min(420px,calc(100vw-32px))] cursor-default rounded-2xl border border-surface-cardBorder bg-surface-card p-6 text-left shadow-[0_24px_48px_theme(colors.black/0.5)]";

const DIALOG_BTN = "h-10 rounded-lg px-4 text-sm transition-colors disabled:opacity-50";
export const DIALOG_BTN_NEUTRAL = `${DIALOG_BTN} border border-surface-chipBorder text-surface-subtle hover:enabled:border-surface-hoverBorder hover:enabled:bg-surface-hoverBg hover:enabled:text-surface-heading`;
export const DIALOG_BTN_DANGER = `${DIALOG_BTN} bg-redText font-semibold text-white hover:enabled:opacity-90`;

const ConfirmDialog = ({ isOpen, title, onCancel, children, actions }: ConfirmDialogProps) => (
  <Modal label={title} isOpen={isOpen} onClose={onCancel} panelClassName={PANEL_CLASS} animated>
    <h2 className="mb-3 pr-6 text-[17px] font-semibold text-surface-heading">{title}</h2>
    {children}
    <div className="mt-1 flex flex-wrap justify-end gap-2">
      <button type="button" onClick={onCancel} className={DIALOG_BTN_NEUTRAL}>
        취소
      </button>
      {actions}
    </div>
  </Modal>
);

export default ConfirmDialog;
