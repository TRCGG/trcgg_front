import { useState } from "react";
import Tooltip from "@/components/ui/Tooltip";
import {
  RECRUIT_DAYS,
  RecruitDay,
  RecruitSchedule,
  RecruitScheduleInput,
} from "@/data/types/recruit";
import { ErrorText } from "./RecruitDialogs";
import {
  autoScheduleTitle,
  scheduleForm,
  ScheduleFormState,
  toScheduleInput,
} from "./recruitFormState";
import { CustomRuleRows, FormRow, PrizeRow, Select, TierRow, TitleRow } from "./RecruitFormFields";
import { DAY_LABEL, timeOptions } from "./recruitTime";
import { buttonClass, CARD_CLASS, FOCUS_RING } from "./RecruitUi";

const POST_HINT =
  "시작하는 날 낮 12시에 글이 올라가요. 낮 12시 이전 시작이면 전날 낮 12시에 올라가요.";

interface Props {
  /** null이면 새 정기 내전 */
  schedule: RecruitSchedule | null;
  isPending: boolean;
  error: string | null;
  onCancel: () => void;
  onSubmit: (body: RecruitScheduleInput) => void;
}

const RecruitScheduleForm = ({ schedule, isPending, error, onCancel, onSubmit }: Props) => {
  const [form, setForm] = useState<ScheduleFormState>(() => scheduleForm(schedule));
  const patch = (next: Partial<ScheduleFormState>) => setForm((prev) => ({ ...prev, ...next }));

  const toggleDay = (day: RecruitDay) =>
    patch({
      days: form.days.includes(day) ? form.days.filter((d) => d !== day) : [...form.days, day],
    });

  return (
    <section>
      <h2 className="mb-2.5 text-[15px] font-bold text-surface-heading">
        {schedule ? `${schedule.title} 수정` : "정기 내전 추가"}
      </h2>
      <form
        className={CARD_CLASS}
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(toScheduleInput(form));
        }}
      >
        <FormRow label="요일">
          <div className="grid w-full max-w-[460px] grid-cols-7 gap-1.5">
            {RECRUIT_DAYS.map((day) => {
              const active = form.days.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${DAY_LABEL[day]}요일`}
                  onClick={() => toggleDay(day)}
                  className={`h-10 rounded-lg border text-[13px] font-semibold transition-colors ${FOCUS_RING} ${
                    active
                      ? "border-surface-accent bg-surface-accentBg text-surface-heading"
                      : "border-surface-cardBorder bg-surface-field text-surface-subtle hover:border-surface-hoverBorder"
                  }`}
                >
                  {DAY_LABEL[day]}
                </button>
              );
            })}
          </div>
        </FormRow>
        <FormRow label="시작 시각">
          <div className="flex items-center gap-2.5">
            <Select
              aria-label="시작 시각"
              value={form.startTime}
              onChange={(e) => patch({ startTime: e.target.value })}
              className="w-[130px]"
            >
              {timeOptions(form.startTime).map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </Select>
            <Tooltip content={POST_HINT}>
              <span
                role="img"
                aria-label={POST_HINT}
                className="flex h-[18px] w-[18px] items-center justify-center rounded-full border border-surface-chipBorder text-[11px] font-bold text-surface-subtle"
              >
                ?
              </span>
            </Tooltip>
          </div>
        </FormRow>
        <TitleRow form={form} placeholder={autoScheduleTitle(form.days)} onChange={patch} />
        <CustomRuleRows form={form} onChange={patch} />
        <TierRow form={form} onChange={patch} />
        <PrizeRow form={form} onChange={patch} />
        <div className="px-4 py-4 md:px-5">
          <div className="flex items-center justify-end gap-2">
            {form.days.length === 0 && (
              <span className="mr-auto text-[13px] text-surface-muted">
                요일을 하나 이상 골라 주세요
              </span>
            )}
            <button type="button" onClick={onCancel} className={buttonClass("ghost")}>
              취소
            </button>
            <button
              type="submit"
              disabled={isPending || form.days.length === 0}
              className={buttonClass("primary")}
            >
              저장
            </button>
          </div>
          <ErrorText message={error} />
        </div>
      </form>
    </section>
  );
};

export default RecruitScheduleForm;
