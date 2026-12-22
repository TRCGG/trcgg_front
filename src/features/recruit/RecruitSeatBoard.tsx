import { Fragment } from "react";
import Avatar from "@/components/ui/Avatar";
import {
  RECRUIT_LANE_CAPACITY,
  RECRUIT_WAIT_CAPACITY,
  RecruitDetail,
  RecruitEntry,
} from "@/data/types/recruit";
import { positionLabel } from "@/features/competition/competitionMeta";
import { freeSeats, JoinSeat, laneSeats, LaneSeats } from "./recruitSeats";
import { CARD_CLASS, FOCUS_RING, Lane, MeBadge, Plus } from "./RecruitUi";

const SIZE = { md: "h-11 sm:h-9", sm: "h-11 sm:h-8" } as const;
const SLOT_GRID = "grid grid-cols-2 gap-1.5 sm:grid-cols-1";
type SlotSize = keyof typeof SIZE;

const EmptySlot = ({ size = "md", className = "" }: { size?: SlotSize; className?: string }) => (
  <div
    aria-hidden="true"
    className={`w-full rounded-lg border border-dashed border-surface-cardBorder ${SIZE[size]} ${className}`}
  />
);

interface AddAction {
  /** 칸에 보이는 글자 */
  text: string;
  /** 어느 자리인지까지 담은 이름 */
  label: string;
  isWait: boolean;
}

interface AddSlotProps {
  action: AddAction;
  disabled: boolean;
  onClick: () => void;
  size?: SlotSize;
}

const AddSlot = ({
  action: { text, label, isWait },
  disabled,
  onClick,
  size = "md",
}: AddSlotProps) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    disabled={disabled}
    onClick={onClick}
    className={`flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed text-[13px] font-semibold transition-colors hover:border-solid hover:border-surface-hoverBorder hover:bg-surface-hoverBg disabled:cursor-wait disabled:opacity-50 ${
      isWait
        ? "border-surface-copyBorder text-surface-subtle"
        : "border-surface-accentBorder text-surface-accentText"
    } ${SIZE[size]} ${FOCUS_RING}`}
  >
    <Plus className="h-3 w-3" />
    {text}
  </button>
);

interface EntrySlotProps {
  entry: RecruitEntry;
  onOpen: (entry: RecruitEntry) => void;
  showMainLane?: boolean;
  size?: SlotSize;
}

const EntrySlot = ({ entry, onOpen, showMainLane = false, size = "md" }: EntrySlotProps) => (
  <button
    type="button"
    onClick={() => onOpen(entry)}
    className={`flex w-full min-w-0 items-center gap-2 rounded-lg border border-surface-rowLine bg-surface-rowHover px-2.5 text-left transition-colors hover:border-surface-hoverBorder hover:bg-surface-hoverBg ${SIZE[size]} ${FOCUS_RING}`}
  >
    <Avatar src={entry.avatarUrl} name={entry.displayName} size={22} className="text-[10px]" />
    <span
      className={`truncate text-[13.5px] ${
        entry.isMe ? "font-bold text-surface-heading" : "font-semibold text-landing-headingSm"
      }`}
    >
      {entry.displayName}
    </span>
    {entry.isMe && <MeBadge />}
    {showMainLane && entry.mainPosition && (
      <span className="ml-auto inline-flex shrink-0">
        <Lane lane={entry.mainPosition} size={16} />
      </span>
    )}
  </button>
);

const emptyKeys = (count: number) =>
  Array.from({ length: Math.max(0, count) }, (_, i) => `empty-${i}`);

interface SlotListProps {
  entries: RecruitEntry[];
  capacity: number;
  /** 가장 앞 빈칸에 신청 버튼을 둔다 */
  addAction: AddAction | null;
  busy: boolean;
  size?: SlotSize;
  showMainLane?: boolean;
  hideEmptyOnPhone?: boolean;
  onAdd: () => void;
  onOpen: (entry: RecruitEntry) => void;
}

const SlotList = ({
  entries,
  capacity,
  addAction,
  busy,
  size = "md",
  showMainLane = false,
  hideEmptyOnPhone = false,
  onAdd,
  onOpen,
}: SlotListProps) => (
  <>
    {entries.map((entry) => (
      <EntrySlot
        key={entry.entryId}
        entry={entry}
        onOpen={onOpen}
        size={size}
        showMainLane={showMainLane}
      />
    ))}
    {emptyKeys(capacity - entries.length).map((key, index) =>
      addAction && index === 0 ? (
        <AddSlot key={key} action={addAction} disabled={busy} onClick={onAdd} size={size} />
      ) : (
        <EmptySlot key={key} size={size} className={hideEmptyOnPhone ? "hidden sm:block" : ""} />
      )
    )}
  </>
);

interface BoardProps {
  detail: RecruitDetail;
  canJoin: boolean;
  busy: boolean;
  onJoin: (seat: JoinSeat) => void;
  onOpenEntry: (entry: RecruitEntry) => void;
}

const LaneCard = ({
  seats,
  hasEntry,
  busy,
  onJoin,
  onOpenEntry,
}: Omit<BoardProps, "detail" | "canJoin"> & { seats: LaneSeats; hasEntry: boolean }) => {
  const { lane, matches, wait, filled, capacity, joinAt } = seats;
  const name = positionLabel(lane);
  const joinTeamNo = joinAt !== null && joinAt !== "wait" ? joinAt.teamNo : null;
  const canWait = joinAt === "wait";
  const seatAction: AddAction = hasEntry
    ? { text: "옮기기", label: `${name} 라인으로 옮기기`, isWait: false }
    : { text: "신청", label: `${name} 신청`, isWait: false };
  const waitAction: AddAction = hasEntry
    ? { text: "대기 옮기기", label: `${name} 대기 옮기기`, isWait: true }
    : { text: "대기 신청", label: `${name} 대기 신청`, isWait: true };

  return (
    <section aria-label={name} className={`${CARD_CLASS} flex flex-col gap-1.5 p-3`}>
      <div className="flex items-center gap-[7px] px-0.5 pb-1.5 pt-0.5">
        <Lane lane={lane} size={20} />
        <h3 className="text-[15px] font-bold text-surface-heading">{name}</h3>
        <span className="ml-auto text-[13px] tabular-nums text-surface-muted">
          <b
            className={`text-[17px] font-extrabold ${
              filled >= capacity ? "text-surface-heading" : "text-surface-accentText"
            }`}
          >
            {filled}
          </b>{" "}
          / {capacity}
        </span>
      </div>

      {matches.map(({ teamNo, entries }, index) => (
        <Fragment key={teamNo}>
          {index > 0 && (
            <div
              aria-hidden="true"
              className="my-1 border-t border-dashed border-surface-copyBorder"
            />
          )}
          <div className={SLOT_GRID}>
            <SlotList
              entries={entries}
              capacity={RECRUIT_LANE_CAPACITY}
              addAction={joinTeamNo === teamNo ? seatAction : null}
              busy={busy}
              onAdd={() => onJoin({ lane, isWait: false })}
              onOpen={onOpenEntry}
            />
          </div>
        </Fragment>
      ))}

      <div className={wait.length > 0 || canWait ? "" : "hidden sm:block"}>
        <div
          className={`mb-1.5 mt-1.5 items-center justify-between border-t border-surface-rowLine px-0.5 pt-2 text-xs font-semibold text-surface-muted ${
            wait.length > 0 ? "flex" : "hidden sm:flex"
          }`}
        >
          <span>대기</span>
          <span className="tabular-nums">
            {wait.length} / {RECRUIT_LANE_CAPACITY}
          </span>
        </div>
        <div className={wait.length > 0 ? SLOT_GRID : "grid gap-1.5"}>
          <SlotList
            entries={wait}
            capacity={RECRUIT_LANE_CAPACITY}
            addAction={canWait ? waitAction : null}
            busy={busy}
            size="sm"
            hideEmptyOnPhone
            onAdd={() => onJoin({ lane, isWait: true })}
            onOpen={onOpenEntry}
          />
        </div>
      </div>
    </section>
  );
};

const LaneBoard = ({ detail, canJoin, ...rest }: BoardProps) => (
  <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
    {laneSeats(detail, canJoin).map((seats) => (
      <LaneCard key={seats.lane} seats={seats} hasEntry={detail.me.entry !== null} {...rest} />
    ))}
  </div>
);

const FreeBoard = ({ detail, canJoin, busy, onJoin, onOpenEntry }: BoardProps) => {
  const { entries, wait, capacity, showWait, canJoinSeat, canJoinWait } = freeSeats(
    detail,
    canJoin
  );
  return (
    <section aria-label="참가자" className={`${CARD_CLASS} mt-3.5`}>
      <div className="grid grid-cols-2 gap-2 p-3 md:grid-cols-5">
        <SlotList
          entries={entries}
          capacity={capacity}
          addAction={canJoinSeat ? { text: "신청", label: "참가 신청", isWait: false } : null}
          busy={busy}
          showMainLane
          onAdd={() => onJoin({ lane: null, isWait: false })}
          onOpen={onOpenEntry}
        />
      </div>
      {showWait && (
        <div className="border-t border-surface-rowLine px-3 pb-3 pt-2.5">
          <div className="px-0.5 pb-2 text-[12.5px] font-semibold tabular-nums text-surface-subtle">
            대기 {wait.length} / {RECRUIT_WAIT_CAPACITY}
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
            <SlotList
              entries={wait}
              capacity={wait.length + (canJoinWait ? 1 : 0)}
              addAction={
                canJoinWait ? { text: "대기 신청", label: "대기 신청", isWait: true } : null
              }
              busy={busy}
              size="sm"
              showMainLane
              onAdd={() => onJoin({ lane: null, isWait: true })}
              onOpen={onOpenEntry}
            />
          </div>
        </div>
      )}
    </section>
  );
};

const RecruitSeatBoard = (props: BoardProps) => {
  const { detail } = props;
  return detail.recruitType === "CUSTOM" && detail.positionMode === "LANE" ? (
    <LaneBoard {...props} />
  ) : (
    <FreeBoard {...props} />
  );
};

export default RecruitSeatBoard;
