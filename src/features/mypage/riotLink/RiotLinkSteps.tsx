import { FormEvent, useEffect } from "react";
import { RiotAccountLookup, RiotLinkChallenge, RiotLinkView } from "@/data/types/me";
import useRemainingSeconds, { formatMinutesSeconds } from "@/hooks/common/useRemainingSeconds";
import { RiotLinkFlow, RiotLinkStep } from "@/hooks/me/useRiotLinkFlow";
import PositionPicker from "@/features/mypage/PositionPicker";
import {
  BTN_GHOST,
  BTN_PRIMARY,
  BTN_TEXT,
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

const ConfirmStep = ({ flow, step }: StepProps<"confirm">) => (
  <>
    <StepIndicator current={0} />
    <DialogTitle>이 계정이 맞나요?</DialogTitle>
    <AccountRow account={step.account} />
    {flow.isRelink && (
      <Notice tone="info">다른 계정으로 바꿔 연동하면 이전 계정의 티어 정보는 지워져요.</Notice>
    )}
    <DialogFoot>
      <button type="button" onClick={flow.backToFind} className={BTN_GHOST}>
        다시 입력
      </button>
      <button
        type="button"
        onClick={() => flow.toPosition(step.account)}
        className={`${BTN_PRIMARY} ml-auto`}
      >
        이 계정으로 진행
      </button>
    </DialogFoot>
  </>
);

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
      <button type="button" onClick={flow.backToFind} className={BTN_GHOST}>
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

const Countdown = ({
  challenge,
  onExpire,
  className,
}: {
  challenge: RiotLinkChallenge;
  onExpire: () => void;
  className: string;
}) => {
  const seconds = useRemainingSeconds(challenge.expiresDate);
  useEffect(() => {
    if (seconds === 0) onExpire();
  }, [seconds, onExpire]);
  return (
    <span className={`font-semibold tabular-nums text-surface-heading ${className}`}>
      {formatMinutesSeconds(seconds)}
    </span>
  );
};

const VerifyStep = ({ flow, step, onExit }: ClosableStepProps<"verify">) => {
  const { account, challenge, notMatched } = step;
  const busy = flow.isVerifying || flow.isStarting;

  if (notMatched) {
    return (
      <>
        <StepIndicator current={2} />
        <DialogTitle>아직 아이콘이 확인되지 않았어요</DialogTitle>
        <div className="mt-4 flex items-center gap-4 rounded-xl border border-surface-cardBorder bg-surface-field px-4 py-3.5">
          <ProfileIcon iconId={challenge.iconId} className="h-14 w-14 rounded-[10px]" />
          <div className="min-w-0 flex-1 text-[15px] font-semibold text-surface-heading">
            {challenge.iconName}
          </div>
          <Countdown challenge={challenge} onExpire={flow.expire} className="text-base" />
        </div>
        <Notice tone="info">
          라이엇에 반영되기까지 몇 분 걸릴 수 있어요. 잠시 후 다시 눌러 주세요. 창을 닫아도 연동되면
          디스코드로 알려 드려요.
        </Notice>
        {step.error && <Notice tone="error">{step.error}</Notice>}
        <DialogFoot>
          <button type="button" onClick={onExit} className={BTN_GHOST}>
            닫기
          </button>
          <button
            type="button"
            onClick={flow.confirmIcon}
            disabled={busy}
            className={`${BTN_PRIMARY} ml-auto`}
          >
            {flow.isVerifying ? "확인 중…" : "다시 확인"}
          </button>
        </DialogFoot>
      </>
    );
  }

  return (
    <>
      <StepIndicator current={2} />
      <DialogTitle>프로필 아이콘을 바꿔 주세요</DialogTitle>
      <DialogSub>
        본인 계정인지 확인하려고 해요. 롤 클라이언트에서 아래 아이콘으로 바꾼 뒤 확인을 눌러 주세요.
      </DialogSub>
      <div className="mt-[18px] flex items-center gap-4 rounded-xl border border-surface-accentBorder bg-surface-field p-4">
        <ProfileIcon
          iconId={challenge.iconId}
          className="h-[72px] w-[72px] rounded-[10px] ring-1 ring-surface-accent"
        />
        <div className="min-w-0 flex-1">
          <div className="text-xs text-surface-muted">바꿀 아이콘</div>
          <div className="mt-1 text-[17px] font-semibold text-surface-heading">
            {challenge.iconName}
          </div>
          <button
            type="button"
            onClick={() => flow.startChallenge(account)}
            disabled={busy}
            className={`${BTN_TEXT} mt-1.5`}
          >
            {flow.isStarting ? "받는 중…" : "다른 아이콘 받기"}
          </button>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-xs text-surface-muted">남은 시간</div>
          <Countdown challenge={challenge} onExpire={flow.expire} className="mt-1 block text-xl" />
        </div>
      </div>
      <ol className="mt-4 flex flex-col gap-1 text-[13px] leading-[1.55] text-primary1">
        {[
          "롤 클라이언트 오른쪽 위 프로필 아이콘을 눌러요.",
          `아이콘 목록에서 '${challenge.iconName}'을 찾아 적용해요. 처음부터 가진 기본 아이콘이에요.`,
          "여기로 돌아와 확인을 눌러요. 연동이 끝나면 아이콘은 원래대로 바꿔도 돼요.",
        ].map((text, i) => (
          <li key={text} className="flex gap-2.5 py-1">
            <span
              aria-hidden="true"
              className="mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full border border-surface-chipBorder bg-surface-chip text-[11px] font-semibold text-surface-subtle"
            >
              {i + 1}
            </span>
            {text}
          </li>
        ))}
      </ol>
      <Notice tone="info">
        창을 닫아도 괜찮아요. 아이콘이 바뀐 게 확인되면 연동을 마치고 디스코드 DM으로 알려 드려요.
      </Notice>
      {step.error && <Notice tone="error">{step.error}</Notice>}
      <DialogFoot>
        <button type="button" onClick={() => flow.toPosition(account)} className={BTN_GHOST}>
          이전
        </button>
        <button
          type="button"
          onClick={flow.confirmIcon}
          disabled={busy}
          className={`${BTN_PRIMARY} ml-auto`}
        >
          {flow.isVerifying ? "확인 중…" : "아이콘 바꿨어요, 확인"}
        </button>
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
    <div className="mt-3 inline-flex h-8 max-w-full items-center gap-2 rounded-full border border-surface-chipBorder bg-surface-chip pl-2 pr-3.5 text-[13px]">
      <ProfileIcon iconId={link.profileIconId} className="h-[18px] w-[18px] rounded" />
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
        onClick={() => flow.startChallenge(step.account)}
        disabled={flow.isStarting}
        className={BTN_PRIMARY}
      >
        {flow.isStarting ? "준비 중…" : "다시 시작"}
      </button>
    </DialogFoot>
  </div>
);

/** 라이엇 계정 연동 단계별 화면: 계정 찾기 → 포지션 → 아이콘 인증. onExit는 마이페이지로 돌아간다. */
const RiotLinkSteps = ({ flow, onExit }: { flow: RiotLinkFlow; onExit: () => void }) => {
  const { step } = flow;
  switch (step.kind) {
    case "find":
      return <FindStep flow={flow} step={step} onExit={onExit} />;
    case "confirm":
      return <ConfirmStep flow={flow} step={step} />;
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

export default RiotLinkSteps;
