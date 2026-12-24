import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import useLeaveWarning, { confirmLeave } from "@/hooks/common/useLeaveWarning";
import useExpiryDraft from "@/hooks/auth/useExpiryDraft";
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
  recruitTimeError,
  toRecruitInput,
} from "./recruitFormState";
import {
  CustomRuleRows,
  FormRow,
  LOCKED_HINT,
  Option,
  PrizeRow,
  Segmented,
  TierRow,
  TitleRow,
} from "./RecruitFormFields";
import { aramSizeLabel, conditionLabel, formatLabels, TYPE_LABEL } from "./recruitMeta";
import { dateLabel, dayIndexOf, relativeDay, timeOf, todayIndex, weekdayOf } from "./recruitTime";
import { DayStrip, TimeInput } from "./RecruitTimePicker";
import { buttonClass, CARD_CLASS, DotList, PrizeIcon, TypeTag } from "./RecruitUi";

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

const StartTimeFields = ({ form, now, onChange }: TimeFieldProps) => {
  const today = todayIndex(now);
  const days = Array.from({ length: RECRUIT_START_DATE_DAYS }, (_, i) => today + i);
  return (
    <>
      {!days.includes(form.startDay) && (
        <p className="text-[13px] text-surface-subtle">
          지금은 {dateLabel(form.startDay)} {form.startTime}에 시작해요.
        </p>
      )}
      <DayStrip
        days={days}
        value={form.startDay}
        now={now}
        onChange={(startDay) => onChange({ startDay })}
      />
      <div className="flex items-start gap-2 text-[13px] text-surface-subtle">
        <TimeInput
          label="시작 시각"
          day={form.startDay}
          value={form.startTime}
          now={now}
          onChange={(startTime) => onChange({ startTime })}
        />
        <span className="leading-10">에 시작</span>
      </div>
    </>
  );
};

/** closeDay가 null(서버에 맡김)인 선택지의 값. 실제 날짜 번호와 겹치지 않는다. */
const AUTO_CLOSE = -1;

const CloseTimeFields = ({
  form,
  now,
  canOmit,
  onChange,
}: TimeFieldProps & { canOmit: boolean }) => {
  const today = todayIndex(now);
  const days = Array.from({ length: RECRUIT_CLOSE_DATE_DAYS }, (_, i) => today + i);
  const options: Option<number>[] = [
    ...(canOmit ? [{ value: AUTO_CLOSE, label: "6시간 뒤 자동 종료" }] : []),
    ...days.map((day) => ({ value: day, label: `${relativeDay(day, now)} (${weekdayOf(day)})` })),
  ];
  return (
    <>
      <p className="text-[13px] text-surface-subtle">
        사람이 모이면 시작해요. 종료 시간이 되면 모집이 끝나요.
      </p>
      <Segmented
        options={options}
        value={form.closeDay ?? AUTO_CLOSE}
        onChange={(day) => onChange({ closeDay: day === AUTO_CLOSE ? null : day })}
      />
      {form.closeDay !== null && (
        <div className="flex items-start gap-2 text-[13px] text-surface-subtle">
          <TimeInput
            label="종료 시각"
            day={form.closeDay}
            value={form.closeTime}
            now={now}
            onChange={(closeTime) => onChange({ closeTime })}
          />
          <span className="leading-10">에 종료</span>
        </div>
      )}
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
  const [initialForm] = useState<RecruitFormState>(() =>
    original ? editRecruitForm(original, Date.now()) : newRecruitForm(Date.now())
  );
  const [form, setForm] = useState(initialForm);
  const [isConfirming, setIsConfirming] = useState(false);
  const timeErrorRef = useRef<HTMLDivElement>(null);
  const save = useSaveRecruit(guildId, original?.id ?? null);
  // isPending은 다음 렌더에야 바뀌어, 거의 동시에 누른 두 번째 클릭을 막지 못한다.
  const isSubmitted = useRef(false);

  const patch = (next: Partial<RecruitFormState>) => setForm((prev) => ({ ...prev, ...next }));
  const isLocked = (field: RecruitLockedField) => original?.lockedFields.includes(field) ?? false;

  const input = toRecruitInput(form, original);
  const timeError = recruitTimeError(form, original, now);
  const isBusy = save.isPending || save.isSuccess;
  const isDirty = !save.isSuccess && JSON.stringify(form) !== JSON.stringify(initialForm);
  useLeaveWarning(isDirty);
  useExpiryDraft({
    name: `recruit:${original?.id ?? "new"}`,
    values: form,
    isDirty,
    onRestore: setForm,
  });
  // 바꾼 사람 본인에게는 DM이 가지 않는다.
  const notifyCount = original
    ? [...original.teams.flatMap((team) => team.entries), ...(original.wait?.entries ?? [])].filter(
        (entry) => !entry.isMe
      ).length
    : 0;
  const isStartChanged = original !== null && input.startDate !== original.startDate;

  const submit = () => {
    if (isSubmitted.current) return;
    isSubmitted.current = true;
    save.mutate(input, {
      onSuccess: (saved) => router.replace(`/recruits/${saved.id}`),
      onError: () => {
        isSubmitted.current = false;
        setIsConfirming(false);
      },
    });
  };

  return (
    <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <form
        className={CARD_CLASS}
        onSubmit={(e) => {
          e.preventDefault();
          if (timeError) {
            timeErrorRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
            return;
          }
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
          {timeError && (
            <div ref={timeErrorRef} role="alert" className="text-[13px] text-redText">
              {timeError}
            </div>
          )}
        </FormRow>
        <TierRow form={form} onChange={patch} isLocked={isLocked("minTier")} />
        <PrizeRow form={form} onChange={patch} />
        <div className="px-4 py-4 md:px-5">
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() =>
                confirmLeave() && router.push(original ? `/recruits/${original.id}` : "/recruits")
              }
              className={buttonClass("ghost")}
            >
              취소
            </button>
            <button type="submit" disabled={isBusy} className={buttonClass("primary")}>
              {original ? "저장" : "모집 올리기"}
            </button>
          </div>
          <ErrorText message={save.isError ? recruitErrorMessage(save.error) : null} />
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
