import { Fragment } from "react";
import Avatar from "@/components/ui/Avatar";
import type { LanePosition } from "@/data/types/h2h";
import {
  RECRUIT_LANE_CAPACITY,
  RECRUIT_WAIT_CAPACITY,
  RecruitDetail,
  RecruitEntry,
} from "@/data/types/recruit";
import { positionLabel } from "@/features/competition/competitionMeta";
import { freeSeats, laneSeats, LaneSeats } from "./recruitSeats";
import { CARD_CLASS, FOCUS_RING, Lane, MeBadge, Plus } from "./RecruitUi";

const SIZE = { md: "h-9", sm: "h-8" } as const;
type SlotSize = keyof typeof SIZE;

const EmptySlot = ({ size = "md" }: { size?: SlotSize }) => (
  <div
    aria-hidden="true"
    className={`w-full rounded-lg border border-dashed border-surface-cardBorder ${SIZE[size]}`}
  />
);

interface AddSlotProps {
  label: string;
  disabled: boolean;
  onClick: () => void;
  size?: SlotSize;
}

const AddSlot = ({ label, disabled, onClick, size = "md" }: AddSlotProps) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    disabled={disabled}
    onClick={onClick}
    className={`flex w-full items-center justify-center rounded-lg border border-dashed border-surface-copyBorder text-primary1 transition-colors hover:border-solid hover:border-surface-hoverBorder hover:bg-surface-hoverBg disabled:cursor-wait disabled:opacity-50 ${SIZE[size]} ${FOCUS_RING}`}
  >
    <Plus />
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
  /** 가장 앞 빈칸에 +를 둔다 */
  addLabel: string | null;
  busy: boolean;
  size?: SlotSize;
  showMainLane?: boolean;
  onAdd: () => void;
  onOpen: (entry: RecruitEntry) => void;
}

const SlotList = ({
  entries,
  capacity,
  addLabel,
  busy,
  size = "md",
  showMainLane = false,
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
      addLabel && index === 0 ? (
        <AddSlot key={key} label={addLabel} disabled={busy} onClick={onAdd} size={size} />
      ) : (
        <EmptySlot key={key} size={size} />
      )
    )}
  </>
);

interface BoardProps {
  detail: RecruitDetail;
  canJoin: boolean;
  busy: boolean;
  onJoin: (lane: LanePosition | null) => void;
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
  const seatAction = hasEntry ? `${name} 라인으로 옮기기` : `${name}에 신청`;
  const waitAction = hasEntry ? `${name} 대기로 옮기기` : `${name} 대기에 신청`;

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
          <SlotList
            entries={entries}
            capacity={RECRUIT_LANE_CAPACITY}
            addLabel={joinTeamNo === teamNo ? seatAction : null}
            busy={busy}
            onAdd={() => onJoin(lane)}
            onOpen={onOpenEntry}
          />
        </Fragment>
      ))}

      <div className="mt-1.5 flex items-center justify-between border-t border-surface-rowLine px-0.5 pt-2 text-xs font-semibold text-surface-muted">
        <span>대기</span>
        <span className="tabular-nums">
          {wait.length} / {RECRUIT_LANE_CAPACITY}
        </span>
      </div>
      <SlotList
        entries={wait}
        capacity={RECRUIT_LANE_CAPACITY}
        addLabel={joinAt === "wait" ? waitAction : null}
        busy={busy}
        size="sm"
        onAdd={() => onJoin(lane)}
        onOpen={onOpenEntry}
      />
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
          addLabel={canJoinSeat ? "참가 신청" : null}
          busy={busy}
          showMainLane
          onAdd={() => onJoin(null)}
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
              addLabel={canJoinWait ? "대기에 신청" : null}
              busy={busy}
              size="sm"
              showMainLane
              onAdd={() => onJoin(null)}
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
