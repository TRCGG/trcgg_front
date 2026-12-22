import { CompetitionApplicationItem } from "@/data/types/competition";
import ClampedText from "@/components/ui/ClampedText";
import { positionLabel, practiceLevelLabel, subPositionLabel } from "./competitionMeta";

interface Props {
  applications: CompetitionApplicationItem[];
  checkedIds: Set<number>;
  /** 처리 요청이 진행 중인 행. 흐리게 두고 다시 누르지 못하게 한다. */
  pendingIds: Set<number>;
  onToggle: (id: number) => void;
  onToggleAll: () => void;
  emptyLabel: string;
}

type CheckState = "on" | "off" | "mixed";

const CheckMark = ({ state }: { state: CheckState }) => (
  <span
    aria-hidden="true"
    className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
      state === "off"
        ? "border-surface-chipBorder bg-surface-field"
        : "border-surface-accent bg-surface-accent"
    }`}
  >
    {state !== "off" && (
      <svg
        className="h-3 w-3"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={3.2}
        strokeLinecap="round"
      >
        <path className="text-white" d={state === "on" ? "M20 6L9 17l-5-5" : "M6 12h12"} />
      </svg>
    )}
  </span>
);

// 헤더와 행이 같은 그리드를 써야 열이 어긋나지 않는다.
// 상태는 탭이 이미 나누고 있어 열로 두지 않는다. 가능 시간대·한마디는 자유 입력이라 넓게 준다.
const GRID = "grid-cols-[34px_1fr_168px_0.9fr_56px_68px_1.3fr_1.6fr]";

const ApplicationTable = ({
  applications,
  checkedIds,
  pendingIds,
  onToggle,
  onToggleAll,
  emptyLabel,
}: Props) => {
  const checkedCount = applications.filter((application) => checkedIds.has(application.id)).length;
  let allState: CheckState = "mixed";
  if (checkedCount === 0) allState = "off";
  else if (checkedCount === applications.length) allState = "on";

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[960px]">
        <div
          className={`grid ${GRID} items-center gap-2.5 border-b border-surface-rowLine bg-surface-tableHead px-4 py-2.5 text-xs text-surface-muted`}
        >
          <button
            type="button"
            onClick={onToggleAll}
            disabled={applications.length === 0 || pendingIds.size > 0}
            aria-label={allState === "off" ? "전체 선택" : "선택 해제"}
            className="flex h-[18px] w-[18px] rounded-[5px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueText disabled:opacity-40"
          >
            <CheckMark state={allState} />
          </button>
          <span>롤 아이디</span>
          <span>포지션</span>
          <span>주 챔피언</span>
          <span className="text-center">팀장</span>
          <span className="text-center">연습량</span>
          <span>가능 시간대</span>
          <span>한마디</span>
        </div>

        {applications.length === 0 ? (
          <div className="px-4 py-11 text-center text-[13px] text-primary3">{emptyLabel}</div>
        ) : (
          applications.map((application) => {
            const checked = checkedIds.has(application.id);
            const pending = pendingIds.has(application.id);
            return (
              <button
                key={application.id}
                type="button"
                onClick={() => onToggle(application.id)}
                disabled={pending}
                aria-pressed={checked}
                aria-busy={pending}
                className={`grid ${GRID} w-full items-center gap-2.5 border-b border-surface-rowLine px-4 py-2.5 text-left transition-[background-color,opacity] last:border-0 disabled:cursor-wait disabled:opacity-50 ${
                  checked ? "bg-surface-accent/[0.08]" : "hover:bg-surface-rowHover"
                }`}
              >
                <CheckMark state={checked ? "on" : "off"} />

                <span className="min-w-0 truncate text-[13px] text-primary1">
                  {application.riotName}
                  <span className="text-primary3">#{application.riotNameTag}</span>
                </span>

                <span className="flex min-w-0 gap-1">
                  <span className="shrink-0 rounded-lg border border-surface-cardBorder bg-surface-tableHead px-1.5 py-0.5 text-[11px] text-primary1">
                    {positionLabel(application.mainPosition)}
                  </span>
                  <span className="truncate rounded-lg border border-surface-chipBorder bg-surface-chip px-1.5 py-0.5 text-[11px] text-primary3">
                    {subPositionLabel(application.subPositions)}
                  </span>
                </span>

                <span className="truncate text-xs text-primary2">
                  {application.champions.length > 0
                    ? application.champions.map((champion) => champion.champName).join(" · ")
                    : "-"}
                </span>

                <span
                  className={`text-center text-xs font-semibold ${
                    application.captainAvailable ? "text-yellow" : "text-primary3"
                  }`}
                >
                  {application.captainAvailable ? "O" : "X"}
                </span>

                <span className="text-center text-xs text-primary2">
                  {practiceLevelLabel(application.practiceLevel)}
                </span>

                <span className="min-w-0 text-xs text-primary2">
                  <ClampedText text={application.availableTime} />
                </span>

                <span className="min-w-0 text-xs text-primary2">
                  <ClampedText text={application.comment} />
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ApplicationTable;
