import Link from "next/link";
import { RefObject, useCallback, useEffect, useRef, useState } from "react";
import Avatar from "@/components/ui/Avatar";
import Tooltip from "@/components/ui/Tooltip";
import RiotLogo, { RiotCircleBadge } from "@/components/ui/RiotLogo";
import { RiotLinkView } from "@/data/types/me";
import copyText from "@/utils/clipboard";
import type { ShowToast } from "@/hooks/common/useToastMessage";
import { formatDate, summonerPath } from "@/features/mypage/mypageFormat";
import { RIOT_LINK_PATH } from "@/features/mypage/riotLink/riotLinkPath";

interface Props {
  username: string;
  avatar?: string | null;
  joinDate: string | null;
  riotLink: RiotLinkView | null;
  notify: ShowToast;
  isCoachMarkOpen: boolean;
  onCloseCoachMark: () => void;
}

const ChevronIcon = ({ size }: { size: number }) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.4}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 6l6 6-6 6" />
  </svg>
);

const CopyIcon = () => (
  <svg
    aria-hidden="true"
    width={13}
    height={13}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
  >
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V6a2 2 0 012-2h9" />
  </svg>
);

// 강조 중인 파란 칩 위에서 회색 호버를 쓰면 그 부분만 까맣게 꺼져 보여서, 파란 계열로 밝힌다.
const CHIP_HOVER = {
  normal: "hover:bg-surface-copyHoverBg hover:text-primary1",
  highlighted: "hover:bg-surface-accent/20 hover:text-surface-accentText",
} as const;

const RiotChip = ({
  riotLink,
  notify,
  highlighted,
  linkRef,
}: Pick<Props, "notify"> & {
  riotLink: RiotLinkView;
  highlighted: boolean;
  linkRef: RefObject<HTMLAnchorElement>;
}) => {
  const { riotName, riotTag } = riotLink;
  const [isCopying, setIsCopying] = useState(false);

  const handleCopy = async () => {
    setIsCopying(true);
    try {
      await copyText(`${riotName}#${riotTag}`);
      notify("라이엇 ID를 복사했습니다.");
    } catch {
      notify("복사하지 못했습니다.", { tone: "error" });
    } finally {
      setIsCopying(false);
    }
  };

  return (
    <span
      className={`relative inline-flex h-8 items-center rounded-full border pr-1 text-[13px] transition-[border-color,background-color,box-shadow] [view-transition-name:riot-link-pill] ${
        highlighted
          ? "border-surface-accentBorder bg-surface-accentBg before:pointer-events-none before:absolute before:-inset-px before:rounded-full before:content-[''] motion-safe:before:animate-chipWave after:pointer-events-none after:absolute after:-inset-px after:rounded-full after:content-[''] motion-safe:after:animate-chipWaveLate"
          : "border-surface-chipBorder bg-surface-chip has-[a:hover]:border-surface-hoverBorder"
      }`}
    >
      {/* 코치마크가 같은 말을 하는 동안에는 툴팁을 띄우지 않는다. */}
      <Tooltip content={highlighted ? null : "내 전적 보기"} compact>
        <Link href={summonerPath(riotName, riotTag)}>
          <a
            ref={linkRef}
            className={`inline-flex h-[30px] items-center gap-2 rounded-full pl-1.5 pr-1.5 text-surface-muted transition-colors ${CHIP_HOVER[highlighted ? "highlighted" : "normal"]}`}
          >
            <RiotCircleBadge />
            <span>
              <span className="font-medium text-surface-heading">{riotName}</span>
              <span className="ml-1 text-surface-muted">#{riotTag}</span>
            </span>
            <span className={highlighted ? "text-surface-accentText" : undefined}>
              <ChevronIcon size={12} />
            </span>
          </a>
        </Link>
      </Tooltip>
      <span
        aria-hidden="true"
        className={`mx-0.5 h-3.5 w-px ${highlighted ? "bg-surface-accentBorder" : "bg-surface-chipBorder"}`}
      />
      <button
        type="button"
        onClick={handleCopy}
        disabled={isCopying}
        aria-label="롤 계정 복사"
        className={`flex h-[26px] w-[26px] items-center justify-center rounded-full text-surface-muted transition-colors ${CHIP_HOVER[highlighted ? "highlighted" : "normal"]}`}
      >
        <CopyIcon />
      </button>
    </span>
  );
};

const RiotChipCoachMark = ({
  onClose,
  returnFocusRef,
}: {
  onClose: () => void;
  returnFocusRef: RefObject<HTMLAnchorElement>;
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  // 확인 버튼이 사라지면 포커스가 페이지 처음으로 튀므로, 말풍선이 가리키던 칩으로 돌려 준다.
  const closeWithFocus = useCallback(() => {
    returnFocusRef.current?.focus();
    onClose();
  }, [onClose, returnFocusRef]);

  useEffect(() => {
    confirmRef.current?.focus({ preventScroll: true });
  }, []);

  // 칩을 눌러 이동할 때도 말풍선 밖을 누른 것이라 함께 닫힌다.
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (!panelRef.current?.contains(e.target as Node)) onClose();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeWithFocus();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, closeWithFocus]);

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="라이엇 태그 안내"
      className="relative z-20 mt-3 w-full rounded-xl border motion-safe:animate-coachIn border-surface-accentBorder bg-surface-coachBg p-4 shadow-[0_12px_32px_theme(colors.black/0.45)] sm:absolute sm:left-0 sm:top-[44px] sm:mt-0 sm:w-[300px]"
    >
      <span
        aria-hidden="true"
        className="absolute -top-[7px] left-5 h-3 w-3 rotate-45 border-l border-t border-surface-accentBorder bg-surface-coachBg"
      />
      <p className="text-sm font-semibold text-surface-heading">라이엇 계정이 연동됐어요</p>
      <p className="mt-1 text-[13px] leading-[1.55] text-surface-subtle">
        이 태그를 누르면 내 내전 전적으로 바로 이동해요.
      </p>
      <div className="mt-3 flex justify-end">
        <button
          ref={confirmRef}
          type="button"
          onClick={closeWithFocus}
          className="inline-flex h-[26px] items-center rounded-md border border-surface-chipBorder px-3 text-xs font-semibold text-primary1 transition-colors hover:border-surface-hoverBorder hover:text-surface-heading"
        >
          확인
        </button>
      </div>
    </div>
  );
};

const LinkIcon = () => (
  <svg
    aria-hidden="true"
    width={15}
    height={15}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M10 13a5 5 0 007.07 0l3-3a5 5 0 00-7.07-7.07l-1.5 1.5" />
    <path d="M14 11a5 5 0 00-7.07 0l-3 3a5 5 0 007.07 7.07l1.5-1.5" />
  </svg>
);

const RiotLinkButton = () => (
  <Link href={RIOT_LINK_PATH}>
    <a className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-surface-accent px-5 text-sm font-semibold text-white shadow-[0_8px_24px_-6px_theme(colors.surface.accent/0.7)] transition-[background-color,box-shadow,transform] hover:bg-surface-accentHover hover:shadow-[0_10px_28px_-6px_theme(colors.surface.accent/0.9)] active:scale-[0.97] max-md:w-full">
      <LinkIcon />
      라이엇 계정 연동하기
      <span
        aria-hidden="true"
        className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
      >
        ›
      </span>
    </a>
  </Link>
);

const RiotLinkPrompt = () => (
  <div className="relative flex basis-full flex-col gap-4 overflow-hidden rounded-xl border border-surface-accentBorder bg-gradient-to-br from-surface-accentBg to-surface-ctaEnd p-5 md:ml-2 md:flex-1 md:basis-0 lg:flex-row lg:items-center lg:gap-6">
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -right-12 -top-20 h-48 w-48 rounded-full bg-surface-accent/10 blur-3xl"
    />
    <div className="relative flex min-w-0 items-start gap-3.5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-riotRed shadow-[0_8px_20px_-8px_theme(colors.surface.riotRed/0.8)]">
        <RiotLogo size={22} className="fill-surface-riotOffWhite" />
      </span>
      <div className="min-w-0">
        <p className="text-base font-semibold text-surface-heading">
          라이엇 계정을 연동하고 더 많은 기능을 이용하세요.
        </p>
        <p className="mt-1 text-[13px] leading-[1.6] text-surface-subtle">
          포지션 설정, 내 전적 조회, 부계정 연동 등 GMOK의 모든 기능을 사용할 수 있습니다.
        </p>
      </div>
    </div>
    <div className="relative">
      <RiotLinkButton />
    </div>
  </div>
);

const UnlinkedBadge = () => (
  <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-surface-chipBorder bg-surface-chip px-3 text-[13px] text-surface-muted">
    <RiotLogo className="fill-surface-muted" />
    라이엇 계정 미연동
  </span>
);

const DateItem = ({
  label,
  value,
  dim = false,
}: {
  label: string;
  value: string;
  dim?: boolean;
}) => (
  <div className="flex items-baseline gap-3">
    <dt className="text-xs text-surface-muted">{label}</dt>
    <dd
      className={`text-[13px] tabular-nums ${dim ? "text-surface-muted" : "text-surface-subtle"}`}
    >
      {value}
    </dd>
  </div>
);

const MyProfileHeader = ({
  username,
  avatar,
  joinDate,
  riotLink,
  notify,
  isCoachMarkOpen,
  onCloseCoachMark,
}: Props) => {
  const chipLinkRef = useRef<HTMLAnchorElement>(null);
  return (
    <section
      aria-label="프로필"
      className="mb-4 rounded-[14px] border border-surface-cardBorder bg-surface-card px-6 pt-6"
    >
      <div className="flex flex-wrap items-center gap-5 pb-6">
        <Avatar src={avatar} name={username} size={72} className="text-[28px] font-semibold" />
        <div className="min-w-0">
          <h2 className="text-2xl font-semibold tracking-[-0.02em] text-surface-heading">
            {username}
          </h2>
          <div className="relative mt-2.5 flex flex-wrap items-center gap-2">
            {riotLink ? (
              <>
                <RiotChip
                  riotLink={riotLink}
                  notify={notify}
                  highlighted={isCoachMarkOpen}
                  linkRef={chipLinkRef}
                />
                <Link href={RIOT_LINK_PATH}>
                  <a className="inline-flex h-8 items-center rounded-full px-2.5 text-[13px] text-surface-muted transition-colors hover:bg-surface-hoverBg hover:text-surface-heading">
                    변경
                  </a>
                </Link>
              </>
            ) : (
              <UnlinkedBadge />
            )}
            {riotLink && isCoachMarkOpen && (
              <RiotChipCoachMark onClose={onCloseCoachMark} returnFocusRef={chipLinkRef} />
            )}
          </div>
        </div>
        {!riotLink && <RiotLinkPrompt />}
      </div>
      <dl
        aria-label="계정 날짜"
        className="flex flex-wrap items-center gap-x-10 gap-y-2 border-t border-surface-rowLine py-4"
      >
        <DateItem label="GMOK 가입" value={joinDate ? formatDate(joinDate) : "-"} />
        <DateItem
          label="라이엇 연동"
          value={riotLink ? formatDate(riotLink.verifiedDate) : "미연동"}
          dim={!riotLink}
        />
      </dl>
    </section>
  );
};

export default MyProfileHeader;
