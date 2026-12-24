import { useState } from "react";
import Toast from "@/components/ui/Toast";
import ToggleSwitch from "@/components/ui/ToggleSwitch";
import LoadErrorCard from "@/components/ui/LoadErrorCard";
import { ClanEmpty, ClanListSkeleton } from "@/features/clanManage/ClanUi";
import useToastMessage from "@/hooks/common/useToastMessage";
import useRecruitSchedules from "@/hooks/recruit/useRecruitSchedules";
import { RecruitSchedule, RecruitScheduleInput } from "@/data/types/recruit";
import { DeleteDialog } from "./RecruitDialogs";
import { recruitErrorMessage } from "./recruitErrors";
import { conditionLabel, formatLabels } from "./recruitMeta";
import RecruitScheduleForm from "./RecruitScheduleForm";
import { DAY_LABEL, dateLabel, dayIndexOf, sortDays, timeOf } from "./recruitTime";
import { buttonClass, CARD_CLASS, DotList, Plus, PrizeIcon } from "./RecruitUi";

const daysLabel = ({ days }: RecruitSchedule) => {
  if (days.length === 7) return "매일";
  const labels = sortDays(days).map((day) => DAY_LABEL[day]);
  return labels.length === 1 ? `${labels[0]}요일` : labels.join(" · ");
};

const nextPostLabel = ({ isActive, nextPostDate }: RecruitSchedule) => {
  if (!isActive) return "꺼져 있어요 · 게시하지 않아요";
  if (!nextPostDate) return null;
  return `다음 게시: ${dateLabel(dayIndexOf(nextPostDate))} ${timeOf(nextPostDate)}`;
};

interface RowProps {
  schedule: RecruitSchedule;
  isToggling: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const ScheduleRow = ({ schedule, isToggling, onToggle, onEdit, onDelete }: RowProps) => {
  const condition = conditionLabel(schedule.condition);
  const formats = formatLabels({ ...schedule, recruitType: "CUSTOM", aramSize: null });
  return (
    <li className="flex flex-col gap-3 border-t border-surface-rowLine px-4 py-4 first:border-t-0 sm:flex-row sm:items-center sm:gap-5 sm:px-5">
      <div
        className={`flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:gap-5 ${
          schedule.isActive ? "" : "opacity-55"
        }`}
      >
        <div className="flex shrink-0 items-baseline gap-2 sm:block sm:w-[88px]">
          <b className="text-[15px] text-surface-heading sm:block">{daysLabel(schedule)}</b>
          <span className="text-[13px] tabular-nums text-surface-subtle">{schedule.startTime}</span>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <b className="truncate text-sm text-surface-heading">{schedule.title}</b>
            {schedule.prize && <PrizeIcon prize={schedule.prize} recruitType="CUSTOM" />}
          </div>
          <DotList
            className="mt-1 text-[12.5px] text-surface-subtle"
            items={condition ? [...formats, condition] : formats}
          />
          <div className="mt-1 text-[12.5px] text-surface-muted">{nextPostLabel(schedule)}</div>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className="mr-1 inline-flex">
          <ToggleSwitch
            checked={schedule.isActive}
            disabled={isToggling}
            onChange={onToggle}
            ariaLabel={`${schedule.title} 자동 게시`}
          />
        </span>
        <button type="button" onClick={onEdit} className={buttonClass("ghost", "sm")}>
          수정
        </button>
        <button type="button" onClick={onDelete} className={buttonClass("ghost", "sm")}>
          삭제
        </button>
      </div>
    </li>
  );
};

const RecruitScheduleManager = ({ guildId }: { guildId: string }) => {
  const { schedules, isLoading, isLoadingError, refetch, save, toggle, remove } =
    useRecruitSchedules(guildId);
  const toast = useToastMessage();
  /** "new"는 추가, null이면 목록을 보여 준다 */
  const [editing, setEditing] = useState<RecruitSchedule | "new" | null>(null);
  const [deleting, setDeleting] = useState<RecruitSchedule | null>(null);

  const openForm = (target: RecruitSchedule | "new") => {
    save.reset();
    setEditing(target);
  };

  const handleSave = (body: RecruitScheduleInput) =>
    save.mutate(
      { id: editing === "new" || !editing ? null : editing.id, body },
      {
        onSuccess: () => {
          setEditing(null);
          toast.show("정기 내전을 저장했어요.");
        },
      }
    );

  const handleToggle = ({ id, isActive }: RecruitSchedule) =>
    toggle.mutate(
      { id, isActive: !isActive },
      { onError: (error) => toast.show(recruitErrorMessage(error), { tone: "error" }) }
    );

  const handleDelete = (id: number) =>
    remove.mutate(id, {
      onSuccess: () => {
        setDeleting(null);
        toast.show("정기 내전을 삭제했어요.");
      },
    });

  const renderRows = () => {
    if (isLoading)
      return <ClanListSkeleton rows={3} rowClass="h-[92px]" label="정기 내전 불러오는 중" />;
    if (schedules.length === 0) {
      return <ClanEmpty>등록된 정기 내전이 없습니다.</ClanEmpty>;
    }
    return (
      <ul>
        {schedules.map((schedule) => (
          <ScheduleRow
            key={schedule.id}
            schedule={schedule}
            isToggling={toggle.isPending && toggle.variables?.id === schedule.id}
            onToggle={() => handleToggle(schedule)}
            onEdit={() => openForm(schedule)}
            onDelete={() => {
              remove.reset();
              setDeleting(schedule);
            }}
          />
        ))}
      </ul>
    );
  };

  return (
    <>
      {editing ? (
        <RecruitScheduleForm
          key={editing === "new" ? "new" : editing.id}
          schedule={editing === "new" ? null : editing}
          isPending={save.isPending}
          error={save.isError ? recruitErrorMessage(save.error) : null}
          onCancel={() => setEditing(null)}
          onSubmit={handleSave}
        />
      ) : (
        <section>
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-surface-heading">
              정기 내전 <span className="tabular-nums">{schedules.length}</span>
            </h2>
            <button
              type="button"
              onClick={() => openForm("new")}
              className={buttonClass("primary", "sm")}
            >
              <Plus />
              정기 내전 추가
            </button>
          </div>
          {isLoadingError ? (
            <LoadErrorCard message="정기 내전을 불러오지 못했습니다." onRetry={refetch} />
          ) : (
            <div className={CARD_CLASS}>{renderRows()}</div>
          )}
        </section>
      )}
      {deleting && (
        <DeleteDialog
          title="정기 내전을 삭제할까요?"
          description={`‘${deleting.title}’의 모집 글이 더는 자동으로 올라가지 않아요. 이미 올라간 모집은 그대로 남아요.`}
          isPending={remove.isPending}
          error={remove.isError ? recruitErrorMessage(remove.error) : null}
          onClose={() => setDeleting(null)}
          onConfirm={() => handleDelete(deleting.id)}
        />
      )}
      <Toast toast={toast} />
    </>
  );
};

export default RecruitScheduleManager;
