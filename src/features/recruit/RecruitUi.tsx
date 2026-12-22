import { ReactNode } from "react";
import LaneIcon from "@/features/h2h/LaneIcon";
import Tooltip from "@/components/ui/Tooltip";
import { SURFACE_PANEL_CLASS } from "@/components/modal/Modal";
import { RecruitPrize, RecruitStatus, RecruitType } from "@/data/types/recruit";
import { prizeText, prizeTitle } from "./recruitMeta";

export const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueText";

const BUTTON_BASE = `inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS_RING}`;

const BUTTON_TONE = {
  primary: "bg-surface-accent text-white hover:bg-surface-accentHover",
  ghost:
    "border border-surface-chipBorder text-primary1 hover:border-surface-hoverBorder hover:bg-surface-hoverBg",
  danger: "bg-board-danger text-white hover:bg-board-dangerBorder",
} as const;

const BUTTON_SIZE = { sm: "h-8 px-3 text-[13px]", md: "h-10 px-4 text-sm" } as const;

export const buttonClass = (
  tone: keyof typeof BUTTON_TONE,
  size: keyof typeof BUTTON_SIZE = "md"
) => `${BUTTON_BASE} ${BUTTON_TONE[tone]} ${BUTTON_SIZE[size]}`;

// 모바일 글자를 16px로 두지 않으면 iOS가 입력칸을 누를 때 화면을 확대한다.
export const FIELD_CLASS =
  "h-10 min-w-0 rounded-lg border border-surface-cardBorder bg-surface-field px-3 text-base text-surface-heading outline-none placeholder:text-surface-muted focus:border-surface-hoverBorder disabled:cursor-not-allowed disabled:opacity-50 md:text-[13.5px]";

export const CARD_CLASS = "rounded-xl border border-surface-cardBorder bg-surface-card";

export const MODAL_CLASS = `${SURFACE_PANEL_CLASS} max-h-[calc(100vh-32px)] w-[440px] max-w-[calc(100vw-32px)] overflow-y-auto`;

export const TypeTag = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex h-[22px] shrink-0 items-center rounded-md border border-surface-chipBorder bg-surface-chip px-2 text-[11.5px] font-bold text-primary1">
    {children}
  </span>
);

const STATUS: Record<RecruitStatus, { label: string; box: string; dot: string }> = {
  OPEN: {
    label: "모집 중",
    box: "bg-surface-accentBg text-surface-accentText",
    dot: "bg-teamWin",
  },
  CONFIRMED: { label: "확정", box: "bg-surface-accent text-white", dot: "bg-white" },
  ENDED: {
    label: "종료",
    box: "border border-surface-chipBorder bg-surface-chip text-surface-subtle",
    dot: "bg-surface-muted",
  },
};

export const StatusPill = ({ status }: { status: RecruitStatus }) => {
  const { label, box, dot } = STATUS[status];
  return (
    <span
      className={`inline-flex h-[22px] shrink-0 items-center gap-[5px] rounded-full px-2 text-[11.5px] font-bold ${box}`}
    >
      <i aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
};

export const MeBadge = () => (
  <span className="inline-flex h-[18px] shrink-0 items-center rounded-[5px] bg-surface-accent px-1.5 text-[11px] font-bold text-white">
    나
  </span>
);

export const OverlapBadge = () => (
  <span className="inline-flex h-5 shrink-0 items-center whitespace-nowrap rounded-[5px] border border-redLighten bg-redDarken px-[7px] text-[11px] font-bold text-redText">
    다른 모집과 겹침
  </span>
);

/** 가운뎃점으로 나눈 한 줄. 좁으면 항목 단위로 줄을 바꾼다. */
export const DotList = ({ items, className = "" }: { items: ReactNode[]; className?: string }) => (
  <div className={`flex flex-wrap items-center gap-y-1 ${className}`}>
    {items.map((item, index) => (
      // eslint-disable-next-line react/no-array-index-key
      <span key={index} className="inline-flex items-center">
        {index > 0 && (
          <span
            aria-hidden="true"
            className="mx-2 h-[3px] w-[3px] shrink-0 rounded-full bg-donation-checkboxBorder"
          />
        )}
        {item}
      </span>
    ))}
  </div>
);

export const Lane = ({ lane, size = 14 }: { lane: string | null; size?: number }) =>
  lane ? (
    <span aria-hidden="true" className="inline-flex shrink-0">
      <LaneIcon position={lane} size={size} />
    </span>
  ) : null;

const GiftIcon = ({ className }: { className: string }) => (
  <svg
    aria-hidden="true"
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3.5 8h17v4h-17zM5 12h14v8.5H5zM12 8v12.5" />
    <path d="M12 8C10.5 3.5 6.5 3 6.5 5.6 6.5 7.4 9 8 12 8zM12 8c1.5-4.5 5.5-5 5.5-2.4C17.5 7.4 15 8 12 8z" />
  </svg>
);

interface PrizeProps {
  prize: RecruitPrize;
  recruitType: RecruitType;
}

/** 목록용. 무엇이 걸렸는지는 툴팁으로 보여 준다. */
export const PrizeIcon = ({ prize, recruitType }: PrizeProps) => {
  const { item, giver } = prizeText(prize);
  const title = prizeTitle(recruitType);
  return (
    <Tooltip
      compact
      className="z-10 shrink-0"
      content={
        <span className="flex flex-col gap-0.5">
          <span className="text-xs font-bold text-yellow">{title}</span>
          <span className="text-sm font-bold text-surface-heading">{item}</span>
          {giver && <span className="text-xs text-surface-subtle">{giver}</span>}
        </span>
      }
    >
      <span
        role="img"
        aria-label={[title, item, giver].filter(Boolean).join(", ")}
        className="flex h-[26px] w-[26px] items-center justify-center rounded-lg bg-yellow text-page-bg shadow-[0_0_14px_theme(colors.yellow/0.35)]"
      >
        <GiftIcon className="h-4 w-4" />
      </span>
    </Tooltip>
  );
};

export const PrizeBanner = ({ prize, recruitType }: PrizeProps) => {
  const { item, giver } = prizeText(prize);
  return (
    <div className="mt-4 flex items-center gap-3 rounded-xl bg-yellow/10 px-4 py-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-yellow text-page-bg">
        <GiftIcon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <div className="text-xs font-bold text-yellow">{prizeTitle(recruitType)}</div>
        <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
          <span className="break-all text-base font-bold text-surface-heading">{item}</span>
          {giver && <span className="text-[13px] text-surface-subtle">{giver}</span>}
        </div>
      </div>
    </div>
  );
};

export const Chevron = ({ className = "" }: { className?: string }) => (
  <svg
    aria-hidden="true"
    className={`h-3.5 w-3.5 shrink-0 ${className}`}
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path d="M3.5 6l4.5 4.5L12.5 6" />
  </svg>
);

export const Plus = ({ className = "h-3.5 w-3.5" }: { className?: string }) => (
  <svg
    aria-hidden="true"
    className={`shrink-0 ${className}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.6}
    strokeLinecap="round"
  >
    <path d="M12 5v14M5 12h14" />
  </svg>
);
