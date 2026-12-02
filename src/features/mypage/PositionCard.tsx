import { ReactNode } from "react";
import { COMPETITION_POSITIONS, COMPETITION_SUB_POSITIONS } from "@/data/types/competition";
import { RiotLinkPositions } from "@/data/types/me";
import { positionLabel } from "@/features/competition/competitionMeta";
import { subPositionText } from "@/features/mypage/mypageFormat";
import MyPageCard from "@/features/mypage/MyPageCard";
import type { PositionEditor } from "@/hooks/me/usePositionEditor";

interface Props {
  saved: RiotLinkPositions | null;
  editor: PositionEditor;
}

const GHOST_BUTTON =
  "h-9 rounded-lg border border-surface-chipBorder bg-transparent px-3 text-[13px] font-semibold text-primary1 transition-colors hover:border-surface-hoverBorder hover:bg-surface-hoverBg";

const PencilIcon = () => (
  <svg
    aria-hidden="true"
    width={13}
    height={13}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" />
  </svg>
);

const Pill = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex h-[30px] items-center rounded-full border border-surface-cardBorder bg-surface-chip px-3 text-[13px] font-medium text-surface-heading">
    {children}
  </span>
);

const KvRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex min-h-[52px] items-center gap-3 border-t border-surface-rowLine">
    <dt className="shrink-0 text-surface-muted">{label}</dt>
    <dd className="ml-auto flex flex-wrap justify-end gap-1.5">{children}</dd>
  </div>
);

interface OptionProps {
  on: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
  role?: "radio";
}

const OptionButton = ({ on, disabled = false, onClick, children, role }: OptionProps) => (
  <button
    type="button"
    role={role}
    aria-checked={role ? on : undefined}
    aria-pressed={role ? undefined : on}
    disabled={disabled}
    onClick={onClick}
    className={`h-8 rounded-full border px-3.5 text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
      on
        ? "border-surface-accent bg-surface-accentBg font-semibold text-surface-heading"
        : "border-surface-chipBorder bg-transparent text-surface-subtle hover:border-surface-hoverBorder"
    }`}
  >
    {children}
  </button>
);

const PositionView = ({ saved }: { saved: RiotLinkPositions }) => (
  <dl className="text-sm">
    <KvRow label="주 포지션">
      <Pill>{positionLabel(saved.mainPosition)}</Pill>
    </KvRow>
    <KvRow label="부 포지션">
      {saved.subPositions.length > 0 ? (
        saved.subPositions.map((position) => (
          <Pill key={position}>{subPositionText(position)}</Pill>
        ))
      ) : (
        <span className="text-surface-muted">없음</span>
      )}
    </KvRow>
  </dl>
);

const PositionForm = ({ draft, editor }: { draft: RiotLinkPositions; editor: PositionEditor }) => (
  <div className="border-t border-surface-rowLine">
    <div id="mypage-main-pos" className="mb-2 mt-3.5 text-xs text-surface-muted">
      주 포지션 · 1개
    </div>
    <div role="radiogroup" aria-labelledby="mypage-main-pos" className="flex flex-wrap gap-1.5">
      {COMPETITION_POSITIONS.map((position) => (
        <OptionButton
          key={position}
          role="radio"
          on={draft.mainPosition === position}
          onClick={() => editor.pickMain(position)}
        >
          {positionLabel(position)}
        </OptionButton>
      ))}
    </div>
    <div id="mypage-sub-pos" className="mb-2 mt-3.5 text-xs text-surface-muted">
      부 포지션 · 여러 개
    </div>
    <div role="group" aria-labelledby="mypage-sub-pos" className="flex flex-wrap gap-1.5">
      {COMPETITION_SUB_POSITIONS.map((position) => (
        <OptionButton
          key={position}
          on={draft.subPositions.includes(position)}
          disabled={position === draft.mainPosition}
          onClick={() => editor.toggleSub(position)}
        >
          {subPositionText(position)}
        </OptionButton>
      ))}
    </div>
    <p className="mb-4 mt-3.5 text-xs leading-[1.6] text-surface-muted">
      대회 신청서와 같은 규칙이에요. 바꿔도 다시 인증할 필요는 없어요.
    </p>
  </div>
);

const PositionCard = ({ saved, editor }: Props) => {
  const { draft } = editor;

  const footer = (() => {
    if (!saved) return null;
    if (!draft) {
      return (
        <button
          type="button"
          onClick={editor.startEdit}
          className={`${GHOST_BUTTON} flex w-full items-center justify-center gap-1.5`}
        >
          <PencilIcon />
          포지션 변경
        </button>
      );
    }
    return (
      <>
        <button type="button" onClick={editor.cancelEdit} className={`${GHOST_BUTTON} flex-1`}>
          취소
        </button>
        <button
          type="button"
          onClick={editor.save}
          disabled={!editor.canSave}
          className="h-9 flex-1 rounded-lg border border-surface-accent bg-surface-accent px-3 text-[13px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {editor.isSaving ? "저장 중…" : "저장"}
        </button>
      </>
    );
  })();

  const body = (() => {
    if (!saved) {
      return (
        <p className="border-t border-surface-rowLine py-7 text-center text-sm text-surface-muted">
          롤 계정을 연동하면 포지션을 정할 수 있어요.
        </p>
      );
    }
    return draft ? <PositionForm draft={draft} editor={editor} /> : <PositionView saved={saved} />;
  })();

  return (
    <MyPageCard titleId="mypage-positions" title="포지션" footer={footer}>
      {body}
    </MyPageCard>
  );
};

export default PositionCard;
