import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/router";
import { FaDiscord } from "react-icons/fa";
import useClickOutside from "@/hooks/common/useClickOutside";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import { canManageGuild } from "@/data/types/guildMember";
import { logout } from "@/services/auth";
import Avatar from "@/components/ui/Avatar";
import { ACCOUNT_ICON_PROPS, ACCOUNT_MENU_ICONS } from "@/components/ui/accountMenuIcons";
import useDemo from "@/hooks/demo/useDemo";
import { resetUser } from "@/utils/analytics";

interface DiscordLoginButtonProps {
  onClick?: () => void;
  username?: string;
}

interface MenuItemProps {
  icon: React.ReactNode;
  onClick: () => void;
  /** 페이지 이동 항목은 오른쪽에 › 를 붙이고, 로그아웃 같은 동작은 붉은 호버로 구분한다. */
  kind?: "link" | "danger";
  children: React.ReactNode;
}

const MenuItem = ({ icon, onClick, kind = "link", children }: MenuItemProps) => {
  const isDanger = kind === "danger";
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={`group flex h-10 w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-2.5 text-left text-sm transition-colors ${
        isDanger
          ? "text-surface-subtle hover:bg-redText/10 hover:text-redText"
          : "text-primary1 hover:bg-surface-hoverBg hover:text-surface-heading"
      }`}
    >
      <svg
        {...ACCOUNT_ICON_PROPS}
        className={`h-[17px] w-[17px] shrink-0 text-surface-muted transition-colors ${
          isDanger ? "group-hover:text-redText" : "group-hover:text-blueText"
        }`}
      >
        {icon}
      </svg>
      <span className="flex-1">{children}</span>
      {!isDanger && (
        <svg
          {...ACCOUNT_ICON_PROPS}
          strokeWidth={2.2}
          className="h-3.5 w-3.5 shrink-0 text-surface-muted opacity-0 transition-opacity group-hover:opacity-100"
        >
          <path d="M9 6l6 6-6 6" />
        </svg>
      )}
    </button>
  );
};

const DiscordLoginButton = ({ onClick, username }: DiscordLoginButtonProps) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  // 호버로 연 메뉴는 마우스가 떠나면 닫고, 클릭으로 연(고정한) 메뉴는 바깥 클릭·Esc로만 닫는다.
  const [isPinned, setIsPinned] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const { currentRole, avatar } = useGuildManagement();
  const canManage = canManageGuild(currentRole);
  const { isDemo, exitDemo } = useDemo();

  const closeMenu = () => {
    setIsDropdownOpen(false);
    setIsPinned(false);
  };

  useClickOutside(dropdownRef, closeMenu);

  useEffect(() => {
    if (!isDropdownOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      closeMenu();
      buttonRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDropdownOpen]);

  const handleLogout = async () => {
    if (isDemo) {
      exitDemo();
      return;
    }

    // 백엔드 로그아웃 API 호출
    await logout();
    resetUser();

    // 페이지 새로고침하여 상태 초기화
    window.location.href = "/";
  };

  const handleClick = () => {
    if (!username) {
      onClick?.();
      return;
    }
    // 터치 기기는 탭 한 번에 mouseenter와 click이 함께 오므로, 호버로 막 열린 메뉴는 닫지 않고 고정한다.
    if (isDropdownOpen && !isPinned) {
      setIsPinned(true);
      return;
    }
    if (isDropdownOpen) {
      closeMenu();
      return;
    }
    setIsDropdownOpen(true);
    setIsPinned(true);
  };

  const navigate = (path: string) => {
    closeMenu();
    router.push(path);
  };

  return (
    <div
      ref={dropdownRef}
      className="relative"
      onMouseEnter={() => username && setIsDropdownOpen(true)}
      onMouseLeave={() => !isPinned && setIsDropdownOpen(false)}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={handleClick}
        aria-haspopup={username ? "menu" : undefined}
        aria-expanded={username ? isDropdownOpen : undefined}
        className="flex h-[40px] min-w-[96px] items-center justify-center gap-1.5 rounded p-2 text-white bg-[#5865F2] hover:bg-[#4752C4] transition whitespace-nowrap text-sm"
      >
        {username ? (
          <Avatar src={avatar} name={username} size={24} className="h-6 w-6 text-xs" />
        ) : (
          <FaDiscord className="w-[24px] h-[24px]" />
        )}
        {username || "로그인"}
        {username && (
          <svg
            aria-hidden="true"
            className={`h-3.5 w-3.5 shrink-0 opacity-80 transition-transform duration-200 ${
              isDropdownOpen ? "rotate-180" : ""
            }`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        )}
      </button>

      {username && isDropdownOpen && (
        // pt-2로 버튼과 메뉴 사이를 띄우면서도 그 틈이 메뉴 영역이라, 내려가는 도중 메뉴가 닫히지 않는다.
        <div className="absolute right-0 top-full z-20 pt-2">
          <div
            role="menu"
            className="w-[220px] animate-fadeIn rounded-xl border border-surface-cardBorder bg-surface-card p-1.5 shadow-[0_16px_32px_theme(colors.black/0.45)] motion-reduce:animate-none"
          >
            {!isDemo && (
              <MenuItem icon={ACCOUNT_MENU_ICONS.me} onClick={() => navigate("/me")}>
                마이페이지
              </MenuItem>
            )}
            {canManage && (
              <MenuItem icon={ACCOUNT_MENU_ICONS.clan} onClick={() => navigate("/clan/upload")}>
                클랜 관리
              </MenuItem>
            )}
            {(!isDemo || canManage) && <div className="mx-1 my-1 h-px bg-surface-rowLine" />}
            <MenuItem icon={ACCOUNT_MENU_ICONS.logout} onClick={handleLogout} kind="danger">
              {isDemo ? "데모 끝내기" : "로그아웃"}
            </MenuItem>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiscordLoginButton;
