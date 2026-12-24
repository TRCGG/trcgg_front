import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { FaDiscord } from "react-icons/fa";
import { confirmLeave } from "@/hooks/common/useLeaveWarning";
import useClickOutside from "@/hooks/common/useClickOutside";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import { canManageGuild } from "@/data/types/guildMember";
import { logout } from "@/services/auth";
import Avatar from "@/components/ui/Avatar";
import { ACCOUNT_ICON_PROPS, ACCOUNT_MENU_ICONS } from "@/components/ui/accountMenuIcons";
import useDemo from "@/hooks/demo/useDemo";
import { resetUser } from "@/utils/analytics";
import { clearDonationDraft } from "@/utils/donationDraft";
import { GuildInfo } from "@/data/types/auth";

interface DiscordLoginButtonProps {
  onClick?: () => void;
  username?: string;
}

interface MenuItemProps {
  icon: React.ReactNode;
  onClick: () => void;
  /** 페이지 이동 항목은 오른쪽에 › 를 붙이고, 로그아웃 같은 동작은 붉은 호버로 구분한다. */
  kind?: "link" | "danger";
  /** 항목 오른쪽에 늘 보이는 보조 값(예: 현재 클랜 이름) */
  trailing?: string;
  className?: string;
  children: React.ReactNode;
}

const MenuItem = ({
  icon,
  onClick,
  kind = "link",
  trailing,
  className = "",
  children,
}: MenuItemProps) => {
  const isDanger = kind === "danger";
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={`group flex h-10 w-full items-center ${className} gap-2.5 whitespace-nowrap rounded-lg px-2.5 text-left text-sm transition-colors ${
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
      {trailing && (
        <span title={trailing} className="min-w-0 max-w-[96px] truncate text-xs text-surface-muted">
          {trailing}
        </span>
      )}
      {!isDanger && (
        <svg
          {...ACCOUNT_ICON_PROPS}
          strokeWidth={2.2}
          className={`h-3.5 w-3.5 shrink-0 text-surface-muted transition-opacity ${
            trailing ? "" : "opacity-0 group-hover:opacity-100"
          }`}
        >
          <path d="M9 6l6 6-6 6" />
        </svg>
      )}
    </button>
  );
};

interface ClanListProps {
  guilds: GuildInfo[];
  selectedId: string;
  onBack: () => void;
  onSelect: (encodedGuildId: string) => void;
}

/** 계정 메뉴 안에서 펼치는 클랜 목록. 메뉴를 닫지 않고 같은 자리에서 바꿔 보여 준다. */
const ClanList = ({ guilds, selectedId, onBack, onSelect }: ClanListProps) => (
  <div>
    <button
      type="button"
      onClick={onBack}
      className="flex h-9 w-full items-center gap-1.5 rounded-lg px-2 text-[13px] text-surface-muted transition-colors hover:bg-surface-hoverBg hover:text-surface-heading"
    >
      <svg {...ACCOUNT_ICON_PROPS} strokeWidth={2.2} className="h-3.5 w-3.5">
        <path d="M15 18l-6-6 6-6" />
      </svg>
      클랜 선택
    </button>
    <div className="mx-1 my-1 h-px bg-surface-rowLine" />
    <ul role="listbox" aria-label="클랜 선택" className="max-h-[280px] overflow-y-auto">
      {guilds.map((guild) => {
        const isSelected = guild.id === selectedId;
        return (
          <li key={guild.id} role="option" aria-selected={isSelected}>
            <button
              type="button"
              onClick={() => onSelect(guild.id)}
              title={guild.name}
              className={`flex min-h-10 w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm leading-snug transition-colors ${
                isSelected
                  ? "bg-surface-accentBg font-semibold text-surface-heading"
                  : "text-primary1 hover:bg-surface-hoverBg hover:text-surface-heading"
              }`}
            >
              {/* 목록에서는 긴 클랜명도 구분할 수 있게 두 줄까지 보여 준다. */}
              <span className="line-clamp-2 min-w-0 flex-1 break-all">{guild.name}</span>
              {isSelected && (
                <svg
                  {...ACCOUNT_ICON_PROPS}
                  strokeWidth={2.4}
                  className="h-4 w-4 shrink-0 text-blueText"
                >
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  </div>
);

const DiscordLoginButton = ({ onClick, username }: DiscordLoginButtonProps) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  // 호버로 연 메뉴는 마우스가 떠나면 닫고, 클릭으로 연(고정한) 메뉴는 바깥 클릭·Esc로만 닫는다.
  const [isPinned, setIsPinned] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const {
    currentRole,
    avatar,
    guilds,
    guildId,
    handleGuildChange,
    canUploadReplay,
    isAuthError,
    retryAuth,
  } = useGuildManagement();
  // 클랜이 하나뿐이면 고를 게 없으니 클랜 전환과 현재 클랜 표시를 모두 숨긴다.
  const canSwitchClan = guilds.length > 1;
  const currentClanName = guilds.find((guild) => guild.id === guildId)?.name ?? "";
  const [menuView, setMenuView] = useState<"main" | "clans">("main");
  const canManage = canManageGuild(currentRole);
  const { isDemo, exitDemo } = useDemo();

  const closeMenu = () => {
    setMenuView("main");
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
    clearDonationDraft();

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
    if (confirmLeave()) router.push(path);
  };

  if (!username && isAuthError) {
    return (
      <button
        type="button"
        onClick={retryAuth}
        title="로그인 상태를 확인하지 못했습니다"
        className="flex h-10 items-center whitespace-nowrap rounded-lg border border-surface-chipBorder bg-surface-card px-3 text-[13px] text-primary1 transition-colors hover:border-surface-hoverBorder hover:bg-surface-hoverBg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueText"
      >
        로그인 다시 확인
      </button>
    );
  }

  return (
    <div
      ref={dropdownRef}
      className="relative"
      onMouseEnter={() => username && setIsDropdownOpen(true)}
      onMouseLeave={() => !isPinned && closeMenu()}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={handleClick}
        aria-haspopup={username ? "menu" : undefined}
        aria-expanded={username ? isDropdownOpen : undefined}
        className={`flex h-10 items-center whitespace-nowrap rounded-lg text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueText ${
          username
            ? `w-full max-w-[200px] gap-2 border pl-1.5 pr-3 ${
                isDropdownOpen
                  ? "border-surface-hoverBorder bg-surface-hoverBg text-surface-heading"
                  : "border-surface-chipBorder bg-surface-card text-primary1 hover:border-surface-hoverBorder hover:bg-surface-hoverBg hover:text-surface-heading"
              }`
            : "min-w-[96px] justify-center gap-1.5 bg-landing-discord px-4 font-semibold text-white hover:bg-landing-discordHover"
        }`}
      >
        {username ? (
          <>
            <Avatar src={avatar} name={username} size={28} className="text-xs" />
            <span className="flex min-w-0 flex-col text-left leading-tight">
              <span className="truncate">{username}</span>
              {canSwitchClan && currentClanName && (
                <span title={currentClanName} className="truncate text-[11px] text-surface-subtle">
                  {currentClanName}
                </span>
              )}
            </span>
            <svg
              aria-hidden="true"
              className={`h-3.5 w-3.5 shrink-0 text-surface-muted transition-transform duration-200 ${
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
          </>
        ) : (
          <>
            <FaDiscord aria-hidden="true" className="h-5 w-5" />
            로그인
          </>
        )}
      </button>

      {username && isDropdownOpen && (
        // pt-2로 버튼과 메뉴 사이를 띄우면서도 그 틈이 메뉴 영역이라, 내려가는 도중 메뉴가 닫히지 않는다.
        <div className="absolute right-0 top-full z-20 pt-2">
          <div
            role="menu"
            className="w-[220px] animate-fadeIn rounded-xl border border-surface-cardBorder bg-surface-card p-1.5 shadow-[0_16px_32px_theme(colors.black/0.45)] motion-reduce:animate-none"
          >
            {menuView === "clans" ? (
              <ClanList
                guilds={guilds}
                selectedId={guildId}
                onBack={() => setMenuView("main")}
                onSelect={(id) => {
                  handleGuildChange(id);
                  closeMenu();
                }}
              />
            ) : (
              <>
                {canSwitchClan && (
                  <>
                    <MenuItem
                      icon={ACCOUNT_MENU_ICONS.switchClan}
                      onClick={() => {
                        setIsPinned(true);
                        setMenuView("clans");
                      }}
                      trailing={currentClanName}
                    >
                      클랜
                    </MenuItem>
                    <div className="mx-1 my-1 h-px bg-surface-rowLine" />
                  </>
                )}
                {/* 넓은 화면에선 헤더에 버튼으로 있어 모바일에서만 메뉴에 넣는다. */}
                {canUploadReplay && (
                  <MenuItem
                    icon={ACCOUNT_MENU_ICONS.replay}
                    onClick={() => navigate("/replay")}
                    className="min-[761px]:hidden"
                  >
                    리플레이 업로드
                  </MenuItem>
                )}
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
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DiscordLoginButton;
