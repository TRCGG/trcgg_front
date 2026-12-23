import { FormEvent, ReactNode, useEffect, useRef } from "react";
import { RiotAccountLookup, RiotLinkChallenge, RiotLinkView } from "@/data/types/me";
import useRemainingSeconds, { formatMinutesSeconds } from "@/hooks/common/useRemainingSeconds";
import { RiotLinkFlow, RiotLinkStep } from "@/hooks/me/useRiotLinkFlow";
import { RiotCircleBadge } from "@/components/ui/RiotLogo";
import PositionPicker from "@/features/mypage/PositionPicker";
import {
  BTN_GHOST,
  BTN_PRIMARY,
  CopyButton,
  DialogFoot,
  DialogSub,
  DialogTitle,
  INPUT,
  Notice,
  ProfileIcon,
  RiotIdText,
  StepIndicator,
} from "@/features/mypage/riotLink/RiotLinkParts";

type StepProps<K extends RiotLinkStep["kind"]> = {
  flow: RiotLinkFlow;
  step: Extract<RiotLinkStep, { kind: K }>;
};

type ClosableStepProps<K extends RiotLinkStep["kind"]> = StepProps<K> & { onExit: () => void };

const FindStep = ({ flow, step, onExit }: ClosableStepProps<"find">) => {
  const invalid = step.fieldError !== null;
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    flow.find();
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <StepIndicator current={0} />
      <DialogTitle>라이엇 계정 연동</DialogTitle>
      <DialogSub>
        연동할 라이엇 ID를 입력해 주세요. 디스코드 계정 하나에 라이엇 계정 하나만 연동돼요.
      </DialogSub>
      <div className="mb-2 mt-[18px] text-xs text-surface-muted">라이엇 ID</div>
      <div className="flex items-center gap-2">
        <input
          id="riot-link-name"
          aria-label="라이엇 이름"
          value={flow.riotName}
          onChange={(e) => flow.editName(e.target.value)}
          onPaste={(e) => {
            if (flow.fillRiotId(e.clipboardData.getData("text"))) e.preventDefault();
          }}
          placeholder="이름"
          autoComplete="off"
          maxLength={32}
          aria-invalid={invalid}
          aria-describedby={invalid ? "riot-link-find-error" : undefined}
          className={`${INPUT} flex-1 ${invalid ? "border-redText" : "border-surface-chipBorder"}`}
        />
        <span aria-hidden="true" className="text-base text-primary3">
          #
        </span>
        <input
          id="riot-link-tag"
          aria-label="라이엇 태그"
          value={flow.riotTag}
          onChange={(e) => flow.editTag(e.target.value)}
          placeholder="KR1"
          autoComplete="off"
          maxLength={9}
          aria-invalid={invalid}
          className={`${INPUT} w-24 ${invalid ? "border-redText" : "border-surface-chipBorder"}`}
        />
      </div>
      {invalid && (
        <p id="riot-link-find-error" role="alert" className="mt-2 text-[13px] text-redText">
          {step.fieldError}
        </p>
      )}
      {step.error && <Notice tone="error">{step.error}</Notice>}
      <DialogFoot>
        <button type="button" onClick={onExit} className={BTN_GHOST}>
          취소
        </button>
        <button type="submit" disabled={!flow.canFind} className={`${BTN_PRIMARY} ml-auto`}>
          {flow.isFinding ? "찾는 중…" : "계정 찾기"}
        </button>
      </DialogFoot>
    </form>
  );
};

const AccountRow = ({ account }: { account: RiotAccountLookup }) => (
  <div className="mt-4 flex items-center gap-3 rounded-[10px] border border-surface-cardBorder bg-surface-field p-3">
    <ProfileIcon iconId={account.profileIconId} className="h-[52px] w-[52px] rounded-full" />
    <div className="min-w-0 text-[15px]">
      <RiotIdText riotName={account.riotName} riotTag={account.riotTag} />
      <div className="mt-0.5 text-xs text-surface-muted">레벨 {account.summonerLevel}</div>
    </div>
  </div>
);

const ConfirmStep = ({ flow, step, onExit }: ClosableStepProps<"confirm">) => {
  const isCurrent = flow.isCurrentAccount(step.account);
  return (
    <>
      <StepIndicator current={0} />
      <DialogTitle>{isCurrent ? "지금 연동된 계정이에요" : "이 계정이 맞나요?"}</DialogTitle>
      <AccountRow account={step.account} />
      {isCurrent && (
        <Notice tone="info">
          같은 계정은 다시 인증하지 않아도 돼요. 포지션은 마이페이지에서 바꿀 수 있어요.
        </Notice>
      )}
      {!isCurrent && flow.isRelink && (
        <Notice tone="info">다른 계정으로 바꿔 연동하면 이전 계정의 티어 정보는 지워져요.</Notice>
      )}
      <DialogFoot>
        <button type="button" onClick={flow.backToFind} className={BTN_GHOST}>
          다시 입력
        </button>
        {isCurrent ? (
          <button type="button" onClick={onExit} className={`${BTN_PRIMARY} ml-auto`}>
            마이페이지로
          </button>
        ) : (
          <button
            type="button"
            onClick={() => flow.toPosition(step.account)}
            className={`${BTN_PRIMARY} ml-auto`}
          >
            이 계정으로 진행
          </button>
        )}
      </DialogFoot>
    </>
  );
};

const PositionStep = ({ flow, step }: StepProps<"position">) => (
  <>
    <StepIndicator current={1} />
    <DialogTitle>포지션을 골라 주세요</DialogTitle>
    <DialogSub>연동 후에도 마이페이지에서 언제든 바꿀 수 있어요.</DialogSub>
    <PositionPicker
      idPrefix="riot-link-pos"
      draft={flow.draft}
      onPickMain={flow.pickMain}
      onToggleSub={flow.toggleSub}
    />
    {step.error && <Notice tone="error">{step.error}</Notice>}
    <DialogFoot>
      <button
        type="button"
        onClick={flow.backToFind}
        disabled={flow.isStarting}
        className={BTN_GHOST}
      >
        이전
      </button>
      <button
        type="button"
        onClick={() => flow.startChallenge(step.account)}
        disabled={!flow.draft.mainPosition || flow.isStarting}
        className={`${BTN_PRIMARY} ml-auto`}
      >
        {flow.isStarting ? "준비 중…" : "인증 시작"}
      </button>
    </DialogFoot>
  </>
);

const AlreadyLinkedStep = ({ flow, step, onExit }: ClosableStepProps<"alreadyLinked">) => (
  <>
    <StepIndicator current={1} />
    <DialogTitle>이미 연동된 계정이에요</DialogTitle>
    <div className="mt-4 flex items-center gap-3 rounded-[10px] border border-surface-cardBorder bg-surface-field p-3 text-sm">
      <ProfileIcon iconId={step.account.profileIconId} className="h-11 w-11 rounded-full" />
      <RiotIdText riotName={step.account.riotName} riotTag={step.account.riotTag} />
    </div>
    <Notice tone="error">
      이 라이엇 계정은 다른 디스코드 회원에게 연동돼 있어요. 본인 계정이라면 클랜 관리자에게 연동
      해제를 요청해 주세요.
    </Notice>
    <DialogFoot>
      <button type="button" onClick={flow.backToFind} className={BTN_GHOST}>
        다른 계정 찾기
      </button>
      <button type="button" onClick={onExit} className={`${BTN_PRIMARY} ml-auto`}>
        닫기
      </button>
    </DialogFoot>
  </>
);

// 남은 시간을 크게 보여 주면 연동에 걸리는 시간으로 읽혀서, 마감이 가까울 때만 눈에 띄게 한다.
const URGENT_SECONDS = 60;
// 백엔드 CHALLENGE_TTL_MS(loltrix_be src/types/riotLink.ts)와 같다. 응답에 시작 시각이 없어 진행 막대의 전체 길이로 쓴다.
const CHALLENGE_SECONDS = 600;

const AutoCheckStatus = ({
  challenge,
  onExpire,
}: {
  challenge: RiotLinkChallenge;
  onExpire: () => void;
}) => {
  const seconds = useRemainingSeconds(challenge.expiresDate);
  useEffect(() => {
    if (seconds === 0) onExpire();
  }, [seconds, onExpire]);
  const urgent = seconds <= URGENT_SECONDS;
  const remainingPercent = Math.min(100, (seconds / CHALLENGE_SECONDS) * 100);
  return (
    <div className="mt-4 border-t border-surface-rowLine pt-3.5">
      <div className="flex items-center justify-between gap-3 text-[13px]">
        <span role="status" className="inline-flex min-w-0 items-center gap-2 text-surface-subtle">
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-surface-accentText motion-safe:animate-accentPulse"
          />
          아이콘 바뀌는지 확인 중
        </span>
        <span className={`shrink-0 ${urgent ? "text-redText" : "text-surface-muted"}`}>
          {urgent ? "곧 만료돼요 · " : "남은 시간 "}
          <span className="font-semibold tabular-nums">{formatMinutesSeconds(seconds)}</span>
        </span>
      </div>
      <div
        aria-hidden="true"
        className="mt-2.5 h-[3px] overflow-hidden rounded-full bg-surface-rowLine"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${
            urgent ? "bg-redText" : "bg-surface-accent"
          }`}
          style={{ width: `${remainingPercent}%` }}
        />
      </div>
    </div>
  );
};

const Strong = ({ children }: { children: ReactNode }) => (
  <span className="text-surface-heading">{children}</span>
);

const VERIFY_GUIDE: { key: string; content: ReactNode }[] = [
  {
    key: "open",
    content: (
      <>
        롤 클라이언트 오른쪽 위 <Strong>프로필 아이콘</Strong>을 눌러요.
      </>
    ),
  },
  {
    key: "apply",
    content: (
      <>
        검색창에 복사한 이름을 붙여 넣고 아이콘을 <Strong>적용</Strong>해요.
      </>
    ),
  },
  { key: "wait", content: "이 화면에서 기다리면 자동으로 완료돼요." },
];

const VerifyStep = ({ flow, step, onExit }: ClosableStepProps<"verify">) => {
  const { challenge } = step;

  return (
    <>
      <StepIndicator current={2} />
      <DialogTitle>프로필 아이콘을 바꿔 주세요</DialogTitle>
      <DialogSub>롤 클라이언트에서 아래 아이콘으로 바꾸면 자동으로 연동돼요.</DialogSub>
      <div className="mt-[18px] rounded-[14px] border border-surface-cardBorder bg-surface-field p-[18px]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <ProfileIcon
              iconId={challenge.iconId}
              className="h-16 w-16 rounded-2xl sm:h-20 sm:w-20"
            />
            <div className="min-w-0">
              <div className="text-xs text-surface-muted">바꿀 아이콘</div>
              <div className="mt-1 break-keep text-lg font-semibold text-surface-heading">
                {challenge.iconName}
              </div>
            </div>
          </div>
          <CopyButton
            text={challenge.iconName}
            label="아이콘 이름"
            size="lg"
            className="w-full sm:w-auto"
          />
        </div>
        <AutoCheckStatus challenge={challenge} onExpire={flow.expire} />
      </div>
      <ol className="mt-4 flex flex-col gap-2 text-[13.5px] leading-[1.55] text-primary1">
        {VERIFY_GUIDE.map(({ key, content }, i) => (
          <li key={key} className="flex gap-2">
            <span aria-hidden="true" className="w-3.5 shrink-0 font-semibold text-surface-muted">
              {i + 1}
            </span>
            <span>{content}</span>
          </li>
        ))}
      </ol>
      <DialogFoot>
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12.5px] leading-[1.5] text-surface-muted">
            창을 닫아도 괜찮아요. 끝나면 디스코드 DM으로 알려 드려요.
          </p>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={flow.backToFind}
              className={`${BTN_GHOST} flex-1 whitespace-nowrap sm:flex-none`}
            >
              다른 계정으로
            </button>
            <button
              type="button"
              onClick={onExit}
              className={`${BTN_GHOST} flex-1 whitespace-nowrap sm:flex-none`}
            >
              닫기
            </button>
          </div>
        </div>
      </DialogFoot>
    </>
  );
};

const DoneStep = ({ link, onExit }: { link: RiotLinkView; onExit: () => void }) => (
  <div className="pt-2 text-center">
    <span
      aria-hidden="true"
      className="mx-auto grid h-[52px] w-[52px] place-items-center rounded-full border border-surface-accent bg-surface-accentBg text-surface-accentText"
    >
      <svg
        width={22}
        height={22}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 12l5 5 9-10" />
      </svg>
    </span>
    <div className="mt-4">
      <DialogTitle>연동이 끝났어요</DialogTitle>
    </div>
    <div className="mt-3 inline-flex h-8 max-w-full items-center gap-2 rounded-full border border-surface-chipBorder bg-surface-chip pl-1.5 pr-3.5 text-[13px] [view-transition-name:riot-link-pill]">
      <RiotCircleBadge />
      <RiotIdText riotName={link.riotName} riotTag={link.riotTag} />
    </div>
    <p className="mt-3 text-[13px] text-surface-muted">
      이제 프로필 아이콘은 원래대로 바꿔도 돼요.
    </p>
    <DialogFoot centered>
      <button type="button" onClick={onExit} className={`${BTN_PRIMARY} min-w-[160px]`}>
        마이페이지로
      </button>
    </DialogFoot>
  </div>
);

const ExpiredStep = ({ flow, step, onExit }: ClosableStepProps<"expired">) => (
  <div className="pt-2 text-center">
    <span
      aria-hidden="true"
      className="mx-auto grid h-[52px] w-[52px] place-items-center rounded-full border border-surface-chipBorder bg-surface-chip text-surface-subtle"
    >
      <svg
        width={22}
        height={22}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
      >
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 2M9 2h6" />
      </svg>
    </span>
    <div className="mt-4">
      <DialogTitle>인증 시간이 지났어요</DialogTitle>
    </div>
    <DialogSub>
      10분 안에 아이콘이 확인되지 않았어요. 새 아이콘을 받아 다시 시도해 주세요.
    </DialogSub>
    <DialogFoot centered>
      <button type="button" onClick={onExit} className={BTN_GHOST}>
        닫기
      </button>
      <button
        type="button"
        onClick={() => flow.restart(step.account)}
        disabled={flow.isStarting}
        className={BTN_PRIMARY}
      >
        {flow.isStarting ? "준비 중…" : "다시 시작"}
      </button>
    </DialogFoot>
  </div>
);

const StepBody = ({ flow, onExit }: { flow: RiotLinkFlow; onExit: () => void }) => {
  const { step } = flow;
  switch (step.kind) {
    case "find":
      return <FindStep flow={flow} step={step} onExit={onExit} />;
    case "confirm":
      return <ConfirmStep flow={flow} step={step} onExit={onExit} />;
    case "position":
      return <PositionStep flow={flow} step={step} />;
    case "alreadyLinked":
      return <AlreadyLinkedStep flow={flow} step={step} onExit={onExit} />;
    case "verify":
      return <VerifyStep flow={flow} step={step} onExit={onExit} />;
    case "done":
      return <DoneStep link={step.link} onExit={onExit} />;
    case "expired":
      return <ExpiredStep flow={flow} step={step} onExit={onExit} />;
    default:
      return null;
  }
};

/** 라이엇 계정 연동 단계별 화면: 계정 찾기 → 포지션 → 아이콘 인증. onExit는 마이페이지로 돌아간다. */
const RiotLinkSteps = ({ flow, onExit }: { flow: RiotLinkFlow; onExit: () => void }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { kind } = flow.step;
  const shownKind = useRef(kind);

  // 단계가 바뀌면 누른 버튼이 사라져 포커스를 잃으므로, 새 단계의 제목으로 옮겨 읽히게 한다.
  useEffect(() => {
    if (shownKind.current === kind) return;
    shownKind.current = kind;
    containerRef.current?.querySelector("h1")?.focus();
  }, [kind]);

  return (
    <div ref={containerRef}>
      <StepBody flow={flow} onExit={onExit} />
    </div>
  );
};

export default RiotLinkSteps;
