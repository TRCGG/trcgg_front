import { useEffect } from "react";

interface DonationLoginDialogProps {
  onClose: () => void;
  onLogin: () => void;
}

const DonationLoginDialog = ({ onClose, onLogin }: DonationLoginDialogProps) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="donation-login-title"
        className="w-full max-w-[380px] rounded-xl border border-donation-fieldBorder bg-donation-chip p-6 text-center"
      >
        <h2 id="donation-login-title" className="mb-2 text-lg font-bold text-donation-heading">
          로그인이 필요합니다
        </h2>
        <p className="mb-[18px] text-sm leading-[1.7] text-donation-muted">
          후원 접수는 디스코드 로그인 후 할 수 있습니다. 로그인하고 후원 페이지로 돌아오면 입력한
          내용이 그대로 남아 있습니다.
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
      </div>
    </div>
  );
};

export default DonationLoginDialog;
