import React from "react";
import Modal from "@/components/modal/Modal";
import { DISCORD_BOT_INSTALL_URL, DISCORD_SUPPORT_URL } from "@/constants/links";
import { logout } from "@/services/auth";
import { resetUser } from "@/utils/analytics";
import { clearDonationDraft } from "@/utils/donationDraft";

interface NoGuildModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PANEL_CLASS =
  "relative w-[min(440px,calc(100vw-32px))] cursor-default rounded-2xl border border-surface-cardBorder bg-surface-card p-6 text-left shadow-[0_24px_48px_theme(colors.black/0.5)]";

const NoGuildModal = ({ isOpen, onClose }: NoGuildModalProps) => {
  const handleBotInstall = () => {
    window.open(DISCORD_BOT_INSTALL_URL, "_blank");
  };

  const handleClose = async () => {
    await logout();
    resetUser();
    clearDonationDraft();
    onClose();

    // 페이지 새로고침으로 로그아웃 상태 반영
    window.location.href = "/";
  };

  return (
    <Modal
      label="서비스에 등록된 길드를 찾을 수 없습니다"
      isOpen={isOpen}
      onClose={handleClose}
      panelClassName={PANEL_CLASS}
      animated
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3 pr-6">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-accentBg text-surface-accentText">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8h.01M11 12h1v4h1" />
            </svg>
          </span>
          <h2 className="text-[17px] font-semibold leading-snug text-surface-heading">
            서비스에 등록된 길드를 찾을 수 없습니다
          </h2>
        </div>

        <div className="flex flex-col gap-2.5 text-sm leading-relaxed text-surface-subtle">
          <p>현재 이용 중인 클랜이 없거나, 시스템에 아직 등록되지 않은 상태입니다.</p>
          <p>
            클랜 디스코드 서버에 GMOK 봇을 초대하면 클랜이 자동으로 등록됩니다.
            <br />
            봇을 초대한 뒤 다시 로그인해 주세요.
          </p>
          <p>
            봇 초대는 서버 관리 권한이 있어야 할 수 있습니다. 권한이 없다면 클랜 운영진에게 봇
            초대를 요청해 주세요.
          </p>
        </div>

        <p className="text-[13px] text-surface-muted">
          문의가 필요하시면{" "}
          <a
            href={DISCORD_SUPPORT_URL}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 transition-colors hover:text-blueText"
          >
            디스코드 지원 서버
          </a>
          로 연락해 주세요.
        </p>

        <div className="mt-1 flex justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            className="h-10 rounded-lg border border-surface-chipBorder px-4 text-sm text-surface-subtle transition-colors hover:border-surface-hoverBorder hover:bg-surface-hoverBg hover:text-surface-heading"
          >
            닫기
          </button>
          <button
            type="button"
            onClick={handleBotInstall}
            className="h-10 rounded-lg bg-surface-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-surface-accentHover"
          >
            봇 초대하기
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default NoGuildModal;
