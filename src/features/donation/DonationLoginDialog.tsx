import Modal from "@/components/modal/Modal";

interface DonationLoginDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: () => void;
}

const DonationLoginDialog = ({ isOpen, onClose, onLogin }: DonationLoginDialogProps) => (
  <Modal
    label="로그인이 필요합니다"
    isOpen={isOpen}
    onClose={onClose}
    animated
    panelClassName="relative mx-4 w-full max-w-[380px] cursor-default rounded-2xl border border-white/[0.08] bg-board-dialog px-6 pb-6 pt-7 text-center text-white shadow-[0_30px_80px_-30px_theme(colors.black/0.9)]"
  >
    <h2 className="text-lg font-bold text-landing-heading">로그인이 필요합니다</h2>
    <p className="mb-5 mt-2 text-sm leading-relaxed text-landing-bodySecondary">
      후원은 디스코드 계정으로 접수됩니다.
      <br />
      로그인한 뒤 이어서 진행해 주세요.
    </p>
    <div className="flex justify-center gap-2">
      <button
        type="button"
        onClick={onClose}
        className="h-[42px] rounded-lg border border-donation-outline bg-transparent px-4 text-sm text-donation-label"
      >
        닫기
      </button>
      <button
        type="button"
        onClick={onLogin}
        className="h-[42px] rounded-lg bg-landing-discord px-[18px] text-sm font-bold text-white hover:bg-landing-discordHover"
      >
        디스코드로 로그인
      </button>
    </div>
  </Modal>
);

export default DonationLoginDialog;
