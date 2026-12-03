import { ReactNode } from "react";
import { RiotIdInput } from "@/data/types/me";

export const BTN_PRIMARY =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-surface-accent px-4 text-[13px] font-semibold text-white transition-colors hover:enabled:bg-surface-accentHover disabled:cursor-not-allowed disabled:opacity-40";
export const BTN_GHOST =
  "inline-flex h-10 items-center justify-center rounded-lg border border-surface-chipBorder px-4 text-[13px] font-semibold text-primary1 transition-colors hover:enabled:border-surface-hoverBorder hover:enabled:bg-surface-hoverBg disabled:opacity-40";
export const BTN_TEXT =
  "rounded text-xs font-semibold text-blueText transition-colors hover:enabled:text-surface-accentText disabled:opacity-40";
export const INPUT =
  "h-11 min-w-0 rounded-[10px] border bg-surface-field px-3.5 text-sm text-surface-heading outline-none transition-colors placeholder:text-surface-muted focus:border-blueText2 focus:shadow-[0_0_0_3px_theme(colors.blueText/0.12)]";

const STEPS = ["계정 찾기", "포지션", "아이콘 인증"] as const;

type StepState = "done" | "on" | "todo";

const LABEL_CLASS: Record<StepState, string> = {
  done: "text-surface-muted",
  on: "font-semibold text-surface-heading",
  todo: "text-primary3",
};

const DOT_CLASS: Record<StepState, string> = {
  done: "border-surface-accentBorder bg-surface-accentBg text-surface-accentText",
  on: "border-surface-accent bg-surface-accent text-white",
  todo: "border-surface-chipBorder",
};

const stepState = (i: number, current: number): StepState => {
  if (i < current) return "done";
  return i === current ? "on" : "todo";
};

/** current는 0부터. 그보다 앞 단계는 완료로 그린다. */
export const StepIndicator = ({ current }: { current: number }) => (
  <ol className="mb-5 flex items-center gap-2 text-xs">
    {STEPS.map((label, i) => {
      const state = stepState(i, current);
      return (
        <li
          key={label}
          aria-current={state === "on" ? "step" : undefined}
          className="flex flex-1 items-center gap-2 last:flex-none"
        >
          <span
            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap ${LABEL_CLASS[state]}`}
          >
            <span
              className={`grid h-[18px] w-[18px] place-items-center rounded-full border text-[11px] ${DOT_CLASS[state]}`}
            >
              {state === "done" ? "✓" : i + 1}
            </span>
            {label}
          </span>
          {i < STEPS.length - 1 && (
            <span aria-hidden="true" className="h-px flex-1 bg-surface-cardBorder" />
          )}
        </li>
      );
    })}
  </ol>
);

export const DialogTitle = ({ children }: { children: ReactNode }) => (
  <h1 className="text-lg font-semibold text-surface-heading">{children}</h1>
);

export const DialogSub = ({ children }: { children: ReactNode }) => (
  <p className="mt-1.5 text-[13px] leading-[1.6] text-surface-muted">{children}</p>
);

export const DialogFoot = ({
  children,
  centered = false,
}: {
  children: ReactNode;
  centered?: boolean;
}) => (
  <div
    className={`mt-6 flex items-center gap-2 border-t border-surface-rowLine pt-4 ${
      centered ? "justify-center" : ""
    }`}
  >
    {children}
  </div>
);

const InfoIcon = () => (
  <svg
    aria-hidden="true"
    width={14}
    height={14}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    className="mt-0.5 shrink-0"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8h.01M11 12h1v5h1" />
  </svg>
);

const AlertIcon = () => (
  <svg
    aria-hidden="true"
    width={14}
    height={14}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    className="mt-0.5 shrink-0"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v6M12 16.5h.01" />
  </svg>
);

export const Notice = ({ tone, children }: { tone: "info" | "error"; children: ReactNode }) => (
  <div
    role={tone === "error" ? "alert" : undefined}
    className={`mt-3 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[13px] leading-[1.55] ${
      tone === "error"
        ? "border-redLighten bg-redDarken text-redText"
        : "border-surface-accentBorder bg-surface-field text-surface-subtle"
    }`}
  >
    {tone === "error" ? <AlertIcon /> : <InfoIcon />}
    <span>{children}</span>
  </div>
);

interface IconProps {
  iconId: number | null;
  className: string;
}

/** Data Dragon 프로필 아이콘. 정적 배포라 next/image 최적화를 쓰지 않는다. */
export const ProfileIcon = ({ iconId, className }: IconProps) =>
  iconId === null ? (
    <span aria-hidden="true" className={`shrink-0 bg-surface-chip ${className}`} />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://ddragon.leagueoflegends.com/cdn/${process.env.NEXT_PUBLIC_DDRAGON_VERSION}/img/profileicon/${iconId}.png`}
      alt=""
      loading="lazy"
      className={`shrink-0 bg-surface-chip object-cover ${className}`}
    />
  );

export const RiotIdText = ({ riotName, riotTag }: RiotIdInput) => (
  <span className="min-w-0 break-all">
    <b className="font-semibold text-surface-heading">{riotName}</b>
    <span className="ml-1 text-surface-muted">#{riotTag}</span>
  </span>
);
