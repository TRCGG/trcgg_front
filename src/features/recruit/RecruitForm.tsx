import { useRouter } from "next/router";
import { useState } from "react";
import useNow from "@/hooks/common/useNow";
import useSaveRecruit from "@/hooks/recruit/useSaveRecruit";
import {
  RECRUIT_CLOSE_DATE_DAYS,
  RECRUIT_START_DATE_DAYS,
  RecruitDetail,
  RecruitInput,
  RecruitLockedField,
  RecruitStartMode,
  RecruitType,
} from "@/data/types/recruit";
import { ErrorText, StartChangeDialog } from "./RecruitDialogs";
import { recruitErrorMessage } from "./recruitErrors";
import {
  autoTitle,
  editRecruitForm,
  newRecruitForm,
  RecruitFormState,
  recruitFormError,
  toRecruitInput,
} from "./recruitFormState";
import {
  CustomRuleRows,
  FormRow,
  LOCKED_HINT,
  Option,
  PrizeRow,
  Segmented,
  Select,
  TierRow,
  TitleRow,
} from "./RecruitFormFields";
import { aramSizeLabel, conditionLabel, formatLabels, TYPE_LABEL } from "./recruitMeta";
import {
  dateLabel,
  dayIndexOf,
  relativeDay,
  shortDate,
  timeOf,
  timeOptions,
  todayIndex,
  weekdayOf,
} from "./recruitTime";
import { buttonClass, CARD_CLASS, DotList, FOCUS_RING, PrizeIcon, TypeTag } from "./RecruitUi";

const TYPE_OPTIONS: Option<RecruitType>[] = (["CUSTOM", "FLEX", "ARAM"] as const).map((value) => ({
  value,
  label: TYPE_LABEL[value],
}));

const START_OPTIONS: Option<RecruitStartMode>[] = [
  { value: "TIME", label: "시간 정하기" },
  { value: "MOBASI", label: "모바시" },
];

const ARAM_OPTIONS: Option<number>[] = [5, 10].map((value) => ({
  value,
  label: aramSizeLabel(value),
}));

interface TimeFieldProps {
  form: RecruitFormState;
  now: number;
  onChange: (patch: Partial<RecruitFormState>) => void;
}

const TimeSelect = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (time: string) => void;
}) => (
  <Select
    aria-label={label}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className="w-[150px]"
  >
    {timeOptions(value).map((time) => (
      <option key={time} value={time}>
        {time}
      </option>
    ))}
  </Select>
);

const StartTimeFields = ({ form, now, onChange }: TimeFieldProps) => {
  const today = todayIndex(now);
  const days = Array.from({ length: RECRUIT_START_DATE_DAYS }, (_, i) => today + i);
  return (
    <>
      <div className="grid w-full grid-cols-7 gap-1.5">
        {days.map((day) => {
          const active = day === form.startDay;
          return (
            <button
              key={day}
              type="button"
              aria-pressed={active}
              aria-label={dateLabel(day)}
              onClick={() => onChange({ startDay: day })}
              className={`flex h-[52px] flex-col items-center justify-center gap-0.5 rounded-lg border transition-colors ${FOCUS_RING} ${
                active
                  ? "border-surface-accent bg-surface-accentBg"
                  : "border-surface-cardBorder bg-surface-field hover:border-surface-hoverBorder"
              }`}
            >
              <span className="text-[13px] font-semibold text-surface-heading">
                {weekdayOf(day)}
              </span>
              <span className="text-[11px] tabular-nums text-surface-subtle">
                {day - today < 2 ? relativeDay(day, now) : shortDate(day)}
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-2 text-[13px] text-surface-subtle">
        <TimeSelect
          label="시작 시각"
          value={form.startTime}
          onChange={(startTime) => onChange({ startTime })}
        />
        에 시작
      </div>
    </>
  );
};

const CloseTimeFields = ({
  form,
  now,
  canOmit,
  onChange,
}: TimeFieldProps & { canOmit: boolean }) => {
  const today = todayIndex(now);
  const days = Array.from({ length: RECRUIT_CLOSE_DATE_DAYS }, (_, i) => today + i);
  return (
    <>
      <p className="text-[13px] text-surface-subtle">
        사람이 모이면 시작해요. 종료 시간이 되면 모집이 끝나요.
      </p>
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-surface-subtle">
        <Select
          aria-label="종료 날짜"
          value={form.closeDay ?? ""}
          onChange={(e) =>
            onChange({ closeDay: e.target.value === "" ? null : Number(e.target.value) })
          }
          className="w-[190px]"
        >
          {canOmit && <option value="">6시간 뒤 자동 종료</option>}
          {days.map((day) => (
            <option key={day} value={day}>
              {dateLabel(day)}
            </option>
          ))}
        </Select>
        {form.closeDay !== null && (
          <>
            <TimeSelect
              label="종료 시각"
              value={form.closeTime}
              onChange={(closeTime) => onChange({ closeTime })}
            />
            에 종료
          </>
        )}
      </div>
    </>
  );
};

const Preview = ({ input }: { input: RecruitInput }) => {
  const condition = conditionLabel(input);
  const hasPrize = input.prizeGiver || input.prizeItem;
  return (
    <aside className="min-w-0 lg:sticky lg:top-24">
      <h2 className="mb-2 text-sm font-bold text-surface-heading">목록에 이렇게 보여요</h2>
      <div className={`${CARD_CLASS} px-4 py-3.5`}>
        <div className="flex items-baseline gap-2">
          <b className="text-lg font-extrabold tabular-nums text-surface-heading">
            {input.startDate ? timeOf(input.startDate) : "모바시"}
          </b>
          <span className="text-[12.5px] text-surface-muted">
            {input.startDate ? dateLabel(dayIndexOf(input.startDate)) : "모이면 시작"}
          </span>
        </div>
        <div className="mt-1.5 flex items-center gap-1.5">
          <TypeTag>{TYPE_LABEL[input.recruitType]}</TypeTag>
          <b className="min-w-0 truncate text-[15px] text-surface-heading">{input.title}</b>
          {hasPrize && (
            <PrizeIcon
              prize={{ giver: input.prizeGiver, item: input.prizeItem }}
              recruitType={input.recruitType}
            />
          )}
        </div>
        <DotList
          className="mt-1.5 text-[12.5px] text-surface-subtle"
          items={condition ? [...formatLabels(input), condition] : formatLabels(input)}
        />
      </div>
    </aside>
  );
};

const startText = (iso: string | null) => ({
  time: iso ? timeOf(iso) : "모바시",
  date: iso ? dateLabel(dayIndexOf(iso)) : "모이면 시작",
});

interface Props {
  guildId: string;
  /** null이면 새 모집 */
  original: RecruitDetail | null;
}

const RecruitForm = ({ guildId, original }: Props) => {
  const router = useRouter();
  const now = useNow();
  const [form, setForm] = useState<RecruitFormState>(() =>
    original ? editRecruitForm(original, Date.now()) : newRecruitForm(Date.now())
  );
  const [isConfirming, setIsConfirming] = useState(false);
  const save = useSaveRecruit(guildId, original?.id ?? null);

  const patch = (next: Partial<RecruitFormState>) => setForm((prev) => ({ ...prev, ...next }));
  const isLocked = (field: RecruitLockedField) => original?.lockedFields.includes(field) ?? false;

  const input = toRecruitInput(form, original);
  const formError = recruitFormError(form, original, now);
  const isBusy = save.isPending || save.isSuccess;
  // 바꾼 사람 본인에게는 DM이 가지 않는다.
  const notifyCount = original
    ? [...original.teams.flatMap((team) => team.entries), ...(original.wait?.entries ?? [])].filter(
        (entry) => !entry.isMe
      ).length
    : 0;
  const isStartChanged = original !== null && input.startDate !== original.startDate;

  const submit = () =>
    save.mutate(input, {
      onSuccess: (saved) => router.replace(`/recruits/${saved.id}`),
      onError: () => setIsConfirming(false),
    });

  return (
    <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <form
        className={CARD_CLASS}
        onSubmit={(e) => {
          e.preventDefault();
          if (isStartChanged && notifyCount > 0) setIsConfirming(true);
          else submit();
        }}
      >
        <FormRow label="유형" hint={isLocked("recruitType") ? LOCKED_HINT : undefined}>
          <Segmented
            options={TYPE_OPTIONS}
            value={form.recruitType}
            disabled={isLocked("recruitType")}
            onChange={(recruitType) => patch({ recruitType })}
          />
        </FormRow>
        <TitleRow form={form} placeholder={autoTitle(form)} onChange={patch} />
        {form.recruitType === "CUSTOM" && (
          <CustomRuleRows
            form={form}
            onChange={patch}
            isPositionLocked={isLocked("positionMode")}
            isSizeLocked={isLocked("customSize")}
          />
        )}
        {form.recruitType === "ARAM" && (
          <FormRow label="인원" hint={isLocked("aramSize") ? LOCKED_HINT : undefined}>
            <Segmented
              options={ARAM_OPTIONS}
              value={form.aramSize}
              disabled={isLocked("aramSize")}
              onChange={(aramSize) => patch({ aramSize })}
            />
          </FormRow>
        )}
        <FormRow label="시작 시간">
          <Segmented
            options={START_OPTIONS}
            value={form.startMode}
            onChange={(startMode) => patch({ startMode })}
          />
          {form.startMode === "TIME" ? (
            <StartTimeFields form={form} now={now} onChange={patch} />
          ) : (
            <CloseTimeFields
              form={form}
              now={now}
              canOmit={original?.startMode !== "MOBASI"}
              onChange={patch}
            />
          )}
        </FormRow>
        <TierRow form={form} onChange={patch} isLocked={isLocked("minTier")} />
        <PrizeRow form={form} onChange={patch} />
        {form.recruitType === "CUSTOM" && (
          <FormRow label="팀 자동 구성" hint="추후 도입" muted>
            <p className="text-[13px] text-surface-muted md:pt-2">
              MMR 도입 후 신청자로 팀을 자동으로 짜 줘요
            </p>
          </FormRow>
        )}
        <div className="px-4 py-4 md:px-5">
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => router.push(original ? `/recruits/${original.id}` : "/recruits")}
              className={buttonClass("ghost")}
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isBusy || formError !== null}
              className={buttonClass("primary")}
            >
              {original ? "저장" : "모집 올리기"}
            </button>
          </div>
          <ErrorText
            message={formError ?? (save.isError ? recruitErrorMessage(save.error) : null)}
          />
        </div>
      </form>

      <Preview input={input} />

      {isConfirming && original && (
        <StartChangeDialog
          from={startText(original.startDate)}
          to={startText(input.startDate)}
          notifyCount={notifyCount}
          isPending={isBusy}
          onClose={() => setIsConfirming(false)}
          onConfirm={submit}
        />
      )}
    </div>
  );
};

export default RecruitForm;
