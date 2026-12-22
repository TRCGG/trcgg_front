import { ReactNode } from "react";
import {
  COMPETITION_POSITIONS,
  COMPETITION_SUB_POSITIONS,
  CompetitionPosition,
  CompetitionSubPosition,
} from "@/data/types/competition";
import { positionLabel } from "@/features/competition/competitionMeta";
import { subPositionText } from "@/features/mypage/mypageFormat";
import { PositionDraft } from "@/features/mypage/positionRules";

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

interface Props {
  /** 한 화면에 두 개가 떠도 라벨 id가 겹치지 않게 한다. */
  idPrefix: string;
  draft: PositionDraft;
  onPickMain: (position: CompetitionPosition) => void;
  onToggleSub: (position: CompetitionSubPosition) => void;
}

const PositionPicker = ({ idPrefix, draft, onPickMain, onToggleSub }: Props) => (
  <>
    <div id={`${idPrefix}-main`} className="mb-2 mt-3.5 text-xs text-surface-muted">
      주 포지션 · 1개
    </div>
    <div role="radiogroup" aria-labelledby={`${idPrefix}-main`} className="flex flex-wrap gap-1.5">
      {COMPETITION_POSITIONS.map((position) => (
        <OptionButton
          key={position}
          role="radio"
          on={draft.mainPosition === position}
          onClick={() => onPickMain(position)}
        >
          {positionLabel(position)}
        </OptionButton>
      ))}
    </div>
    <div id={`${idPrefix}-sub`} className="mb-2 mt-3.5 text-xs text-surface-muted">
      부 포지션 · 여러 개
    </div>
    <div role="group" aria-labelledby={`${idPrefix}-sub`} className="flex flex-wrap gap-1.5">
      {COMPETITION_SUB_POSITIONS.map((position) => (
        <OptionButton
          key={position}
          on={draft.subPositions.includes(position)}
          disabled={position === draft.mainPosition}
          onClick={() => onToggleSub(position)}
        >
          {subPositionText(position)}
        </OptionButton>
      ))}
    </div>
  </>
);

export default PositionPicker;
