import { ReactNode, SelectHTMLAttributes } from "react";
import { TIER_LABEL, TierEmblem } from "@/features/matchHistory/SoloRankPanel";
import {
  RECRUIT_PRIZE_GIVER_MAX,
  RECRUIT_PRIZE_ITEM_MAX,
  RECRUIT_TIERS,
  RECRUIT_TITLE_MAX,
  RecruitBanPick,
  RecruitPositionMode,
  RecruitSeries,
  RecruitTier,
} from "@/data/types/recruit";
import { RuleForm } from "./recruitFormState";
import { BAN_PICK_LABEL, isRecruitTier, POSITION_MODE_LABEL, SERIES_LABEL } from "./recruitMeta";
import { Chevron, FIELD_CLASS, FOCUS_RING } from "./RecruitUi";

export const LOCKED_HINT = "신청자가 있어 바꿀 수 없어요";

interface RowProps {
  label: string;
  hint?: string;
  muted?: boolean;
  children: ReactNode;
}

export const FormRow = ({ label, hint, muted = false, children }: RowProps) => (
  <div
    role="group"
    aria-label={label}
    className="flex flex-col gap-2.5 border-b border-surface-rowLine px-4 py-[18px] md:grid md:grid-cols-[150px_minmax(0,1fr)] md:gap-4 md:px-5"
  >
    <div className="md:pt-2">
      <div
        className={`text-[13.5px] font-semibold ${muted ? "text-surface-subtle" : "text-surface-heading"}`}
      >
        {label}
      </div>
      {hint && <div className="mt-0.5 text-xs text-surface-muted">{hint}</div>}
    </div>
    <div className="flex min-w-0 flex-col items-start gap-2.5">{children}</div>
  </div>
);

export interface Option<T> {
  value: T;
  label: string;
  isDefault?: boolean;
}

interface SegmentedProps<T> {
  options: Option<T>[];
  value: T;
  disabled?: boolean;
  onChange: (value: T) => void;
}

export const Segmented = <T extends string | number>({
  options,
  value,
  disabled = false,
  onChange,
}: SegmentedProps<T>) => (
  <div className="inline-flex max-w-full flex-wrap gap-0.5 rounded-[10px] border border-surface-cardBorder bg-surface-field p-[3px]">
    {options.map((option) => {
      const active = option.value === value;
      return (
        <button
          key={option.value}
          type="button"
          aria-pressed={active}
          disabled={disabled}
          onClick={() => onChange(option.value)}
          className={`inline-flex h-[34px] items-center gap-1 rounded-lg px-3.5 text-[13px] font-semibold transition-colors disabled:cursor-not-allowed ${FOCUS_RING} ${
            active
              ? "bg-surface-accentBg text-surface-heading disabled:opacity-60"
              : "text-surface-subtle hover:enabled:text-surface-heading disabled:opacity-40"
          }`}
        >
          {option.label}
          {option.isDefault && (
            <span className="text-[11px] font-medium text-surface-subtle">기본</span>
          )}
        </button>
      );
    })}
  </div>
);

export const Select = ({
  children,
  className = "",
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) => (
  <span className={`relative inline-flex ${className}`}>
    <select {...props} className={`${FIELD_CLASS} w-full cursor-pointer appearance-none pr-9`}>
      {children}
    </select>
    <Chevron className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-surface-subtle" />
  </span>
);

const optionsOf = <T extends string>(
  labels: Record<T, string>,
  values: T[],
  defaultValue?: T
): Option<T>[] =>
  values.map((value) => ({ value, label: labels[value], isDefault: value === defaultValue }));

const POSITION_OPTIONS = optionsOf<RecruitPositionMode>(POSITION_MODE_LABEL, ["LANE", "FREE"]);
const SERIES_OPTIONS = optionsOf<RecruitSeries>(SERIES_LABEL, ["ONE", "TWO", "BO3", "BO5"], "BO3");
const BAN_PICK_OPTIONS = optionsOf<RecruitBanPick>(
  BAN_PICK_LABEL,
  ["NORMAL", "FEARLESS"],
  "FEARLESS"
);
const FREE_SIZE = 10;
const SIZES = [10, 20, 40];

interface FieldsProps {
  form: RuleForm;
  onChange: (patch: Partial<RuleForm>) => void;
}

export const TitleRow = ({
  form,
  placeholder,
  onChange,
}: FieldsProps & { placeholder: string }) => (
  <FormRow label="제목" hint="선택">
    <input
      aria-label="제목"
      value={form.title}
      maxLength={RECRUIT_TITLE_MAX}
      placeholder={`${placeholder} (비우면 자동)`}
      onChange={(e) => onChange({ title: e.target.value })}
      className={`${FIELD_CLASS} w-full`}
    />
  </FormRow>
);

interface CustomRowsProps extends FieldsProps {
  isPositionLocked?: boolean;
  isSizeLocked?: boolean;
}

/** 내전에만 있는 항목 */
export const CustomRuleRows = ({
  form,
  onChange,
  isPositionLocked = false,
  isSizeLocked = false,
}: CustomRowsProps) => (
  <>
    <FormRow label="포지션" hint={isPositionLocked ? LOCKED_HINT : undefined}>
      <Segmented
        options={POSITION_OPTIONS}
        value={form.positionMode}
        disabled={isPositionLocked}
        onChange={(positionMode) =>
          onChange(
            positionMode === "FREE" ? { positionMode, customSize: FREE_SIZE } : { positionMode }
          )
        }
      />
    </FormRow>
    <FormRow label="인원" hint={isSizeLocked ? LOCKED_HINT : undefined}>
      <Segmented
        options={SIZES.filter(
          (size) => form.positionMode !== "FREE" || size === FREE_SIZE || size === form.customSize
        ).map((size) => ({ value: size, label: `${size}명` }))}
        value={form.customSize}
        disabled={isSizeLocked}
        onChange={(customSize) => onChange({ customSize })}
      />
    </FormRow>
    <FormRow label="판수">
      <Segmented
        options={SERIES_OPTIONS}
        value={form.series}
        onChange={(series) => onChange({ series })}
      />
    </FormRow>
    <FormRow label="밴픽">
      <Segmented
        options={BAN_PICK_OPTIONS}
        value={form.banPick}
        onChange={(banPick) => onChange({ banPick })}
      />
    </FormRow>
  </>
);

const tierRank = (tier: RecruitTier) => RECRUIT_TIERS.indexOf(tier);

interface TierSelectProps {
  label: string;
  value: RecruitTier | null;
  disabled: boolean;
  isAllowed: (tier: RecruitTier) => boolean;
  onChange: (tier: RecruitTier | null) => void;
}

const TierSelect = ({ label, value, disabled, isAllowed, onChange }: TierSelectProps) => (
  <span className="inline-flex items-center gap-2">
    {value && <TierEmblem tier={value} size="sm" />}
    <Select
      aria-label={label}
      value={value ?? ""}
      disabled={disabled}
      onChange={(e) => onChange(isRecruitTier(e.target.value) ? e.target.value : null)}
      className="w-[150px]"
    >
      <option value="">제한 없음</option>
      {RECRUIT_TIERS.map((tier) => (
        <option key={tier} value={tier} disabled={!isAllowed(tier)}>
          {TIER_LABEL[tier]}
        </option>
      ))}
    </Select>
  </span>
);

export const TierRow = ({
  form,
  onChange,
  isLocked = false,
}: FieldsProps & { isLocked?: boolean }) => {
  const { minTier, maxTier } = form;
  return (
    <FormRow label="티어 조건" hint={isLocked ? LOCKED_HINT : "솔로랭크 · 선택"}>
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-surface-subtle">
        <TierSelect
          label="최소 티어"
          value={minTier}
          disabled={isLocked}
          isAllowed={(tier) => !maxTier || tierRank(tier) <= tierRank(maxTier)}
          onChange={(tier) => onChange({ minTier: tier })}
        />
        <span>~</span>
        <TierSelect
          label="최대 티어"
          value={maxTier}
          disabled={isLocked}
          isAllowed={(tier) => !minTier || tierRank(tier) >= tierRank(minTier)}
          onChange={(tier) => onChange({ maxTier: tier })}
        />
      </div>
    </FormRow>
  );
};

export const PrizeRow = ({ form, onChange }: FieldsProps) => (
  <FormRow label="상품" hint="선택">
    <div className="flex w-full flex-col gap-2 sm:flex-row">
      <input
        aria-label="상품 건 사람"
        value={form.prizeGiver}
        maxLength={RECRUIT_PRIZE_GIVER_MAX}
        placeholder="상품 건 사람"
        onChange={(e) => onChange({ prizeGiver: e.target.value })}
        className={`${FIELD_CLASS} sm:w-[200px]`}
      />
      <input
        aria-label="상품명"
        value={form.prizeItem}
        maxLength={RECRUIT_PRIZE_ITEM_MAX}
        placeholder="상품명"
        onChange={(e) => onChange({ prizeItem: e.target.value })}
        className={`${FIELD_CLASS} sm:flex-1`}
      />
    </div>
  </FormRow>
);
