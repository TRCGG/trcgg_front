import Link from "next/link";
import { ReactNode, useId, useState } from "react";
import Modal from "@/components/modal/Modal";
import Avatar from "@/components/ui/Avatar";
import SkeletonBar from "@/components/ui/SkeletonBar";
import ChampIcon from "@/features/h2h/ChampIcon";
import { TIER_LABEL, TierEmblem } from "@/features/matchHistory/SoloRankPanel";
import { summonerPath } from "@/features/mypage/mypageFormat";
import useRecruitEntryCard from "@/hooks/recruit/useRecruitEntryCard";
import type { LanePosition } from "@/data/types/h2h";
import {
  RECRUIT_CANCEL_REASON_MAX,
  RecruitDetail,
  RecruitEntry,
  RecruitListItem,
} from "@/data/types/recruit";
import { positionLabel } from "@/features/competition/competitionMeta";
import { isMoveLocked } from "./recruitGroups";
import { isRecruitTier, seatLabel } from "./recruitMeta";
import { dayTimeLabel, timeOf, untilLabel } from "./recruitTime";
import { JoinSeat } from "./recruitSeats";
import { buttonClass, Lane, MODAL_CLASS } from "./RecruitUi";

const REASON_MIN = 4;

const Title = ({ children }: { children: ReactNode }) => (
  <h2 className="pr-8 text-lg font-extrabold text-surface-heading">{children}</h2>
);

const Actions = ({ children }: { children: ReactNode }) => (
  <div className="mt-[18px] flex gap-2 [&>button]:flex-1">{children}</div>
);

export const ErrorText = ({ message }: { message: string | null }) =>
  message ? (
    <p role="alert" className="mt-3 text-[13px] leading-relaxed text-redText">
      {message}
    </p>
  ) : null;

const TimeBox = ({
  time,
  title,
  caption,
  side,
}: {
  time: string;
  title: string;
  caption: string | null;
  side?: string;
}) => (
  <div className="flex items-center gap-3 rounded-[10px] border border-surface-rowLine bg-surface-field px-3.5 py-3">
    <span className="w-14 shrink-0 text-base font-extrabold tabular-nums text-surface-heading">
      {time}
    </span>
    <div className="min-w-0">
      <b className="block truncate text-[13.5px] text-surface-heading">{title}</b>
      {caption && <span className="text-[12.5px] text-surface-muted">{caption}</span>}
    </div>
    {side && <span className="ml-auto shrink-0 text-xs text-surface-subtle">{side}</span>}
  </div>
);

const DownArrow = () => (
  <div aria-hidden="true" className="flex h-[18px] items-center justify-center text-surface-muted">
    <svg
      className="h-4 w-4"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path d="M8 3v10M3.5 8.5L8 13l4.5-4.5" />
    </svg>
  </div>
);

interface CancelDialogProps {
  detail: RecruitDetail;
  /** 취소할 사람. 본인이면 null */
  target: RecruitEntry | null;
  isPending: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export const CancelDialog = ({
  detail,
  target,
  isPending,
  error,
  onClose,
  onConfirm,
}: CancelDialogProps) => {
  const [reason, setReason] = useState("");
  const reasonId = useId();
  const { length } = reason.trim();
  const tooShort = length > 0 && length < REASON_MIN;
  const isConfirmed = detail.status === "CONFIRMED";

  return (
    <Modal label="신청 취소" isOpen onClose={onClose} panelClassName={MODAL_CLASS}>
      <Title>{target ? "운영진으로 신청을 취소해요" : "신청을 취소할까요?"}</Title>
      {target ? (
        <div className="mt-3.5 flex items-center gap-2.5 rounded-[10px] border border-surface-rowLine bg-surface-field px-3 py-2.5 text-[13px]">
          <Avatar src={target.avatarUrl} name={target.displayName} size={28} />
          <b className="truncate text-surface-heading">{target.displayName}</b>
          <span className="shrink-0 text-[12.5px] text-surface-muted">
            {seatLabel({
              teamNo: detail.wait?.entries.some((e) => e.entryId === target.entryId) ? null : 1,
              lane: target.lane,
            })}
          </span>
        </div>
      ) : (
        <p className="mt-2 text-[13.5px] leading-relaxed text-surface-subtle">
          {[
            detail.title,
            detail.me.entry && seatLabel(detail.me.entry),
            isConfirmed ? "확정" : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
      {!target && isConfirmed && (
        <p className="mt-3.5 rounded-md border border-redLighten bg-redDarken px-3 py-2 text-[13px] leading-relaxed text-redText">
          정원이 다 차서 확정된 모집이에요. 지금 취소하면 함께하기로 한 분들에게 피해가 갈 수
          있어요.
        </p>
      )}
      <label htmlFor={reasonId} className="mt-4 block text-[12.5px] font-semibold text-primary1">
        취소 사유
        <textarea
          id={reasonId}
          value={reason}
          maxLength={RECRUIT_CANCEL_REASON_MAX}
          onChange={(e) => setReason(e.target.value)}
          className={`mt-1.5 h-[76px] w-full resize-none rounded-lg border bg-surface-field px-3 py-2.5 text-base font-normal text-surface-heading outline-none md:text-[13.5px] ${
            tooShort
              ? "border-redText"
              : "border-surface-cardBorder focus:border-surface-hoverBorder"
          }`}
        />
      </label>
      <div className="mt-1.5 flex justify-between text-xs text-surface-muted">
        <span className={tooShort ? "text-redText" : ""}>
          {tooShort ? `${REASON_MIN}자 이상 적어 주세요` : `${REASON_MIN}자 이상`}
        </span>
        <span className="tabular-nums">
          {length} / {RECRUIT_CANCEL_REASON_MAX}자
        </span>
      </div>
      <ErrorText message={error} />
      <Actions>
        <button
          type="button"
          disabled={isPending}
          onClick={onClose}
          className={buttonClass("ghost")}
        >
          돌아가기
        </button>
        <button
          type="button"
          disabled={length < REASON_MIN || isPending}
          onClick={() => onConfirm(reason.trim())}
          className={buttonClass("danger")}
        >
          신청 취소
        </button>
      </Actions>
    </Modal>
  );
};

const placeLabel = ({ lane, isWait }: JoinSeat) =>
  [lane && positionLabel(lane), isWait && "대기"].filter(Boolean).join(" ");

interface ConflictDialogProps {
  detail: RecruitDetail;
  seat: JoinSeat;
  /** 시간이 겹치는 내 신청들 */
  conflicts: RecruitListItem[];
  now: number;
  isPending: boolean;
  onClose: () => void;
  onMove: () => void;
}

export const ConflictDialog = ({
  detail,
  seat,
  conflicts,
  now,
  isPending,
  onClose,
  onMove,
}: ConflictDialogProps) => {
  const isLocked = isMoveLocked(conflicts, now);
  const moveTitle = `시간이 겹쳐요. 이 ${seat.isWait ? "모집의 대기로" : "모집으로"} 옮길까요?`;

  return (
    <Modal label="시간이 겹치는 신청" isOpen onClose={onClose} panelClassName={MODAL_CLASS}>
      <Title>{isLocked ? "시간이 겹쳐서 신청할 수 없어요" : moveTitle}</Title>
      <p className="mt-2 text-[13.5px] leading-relaxed text-surface-subtle">
        {isLocked
          ? "곧 시작하는 확정된 모집이라 옮길 수 없어요."
          : "앞뒤 2시간 안에는 하나만 신청할 수 있어요. 옮기면 기존 신청은 취소돼요."}
      </p>
      <div className="mt-3.5 flex flex-col gap-1">
        {conflicts.map((item) => (
          <TimeBox
            key={item.id}
            time={item.startDate ? timeOf(item.startDate) : ""}
            title={item.title}
            caption={[
              item.myEntry && seatLabel(item.myEntry),
              item.status === "CONFIRMED" ? "확정" : null,
            ]
              .filter(Boolean)
              .join(" · ")}
            side={isLocked && item.startDate ? untilLabel(item.startDate, now) : undefined}
          />
        ))}
        {!isLocked && detail.startDate && (
          <>
            <DownArrow />
            <TimeBox
              time={timeOf(detail.startDate)}
              title={detail.title}
              caption={placeLabel(seat)}
            />
          </>
        )}
      </div>
      <Actions>
        <button
          type="button"
          onClick={onClose}
          className={buttonClass(isLocked ? "primary" : "ghost")}
        >
          {isLocked ? "확인" : "그대로 두기"}
        </button>
        {!isLocked && (
          <button
            type="button"
            disabled={isPending}
            onClick={onMove}
            className={buttonClass("primary")}
          >
            옮기기
          </button>
        )}
      </Actions>
    </Modal>
  );
};

interface ApplyDialogProps {
  detail: RecruitDetail;
  seat: JoinSeat;
  now: number;
  isPending: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const ApplyDialog = ({
  detail,
  seat,
  now,
  isPending,
  onClose,
  onConfirm,
}: ApplyDialogProps) => {
  const { lane, isWait } = seat;
  const place = placeLabel(seat);
  return (
    <Modal label="참가 신청" isOpen onClose={onClose} panelClassName={MODAL_CLASS}>
      <div className="flex items-center gap-3">
        {lane && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-surface-chipBorder bg-surface-chip">
            <Lane lane={lane} size={20} />
          </span>
        )}
        <Title>{place ? `${place}에 신청할까요?` : "참가 신청할까요?"}</Title>
      </div>
      <p className="mt-2 text-[13.5px] leading-relaxed text-surface-subtle">
        {detail.startDate ? dayTimeLabel(detail.startDate, now) : "모바시"} · {detail.title}
      </p>
      <Actions>
        <button type="button" onClick={onClose} className={buttonClass("ghost")}>
          돌아가기
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={onConfirm}
          className={buttonClass("primary")}
        >
          {isWait ? "대기 신청" : "신청"}
        </button>
      </Actions>
    </Modal>
  );
};

interface LaneMoveDialogProps {
  lane: LanePosition;
  isPending: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const LaneMoveDialog = ({ lane, isPending, onClose, onConfirm }: LaneMoveDialogProps) => (
  <Modal label="라인 옮기기" isOpen onClose={onClose} panelClassName={MODAL_CLASS}>
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-surface-chipBorder bg-surface-chip">
        <Lane lane={lane} size={20} />
      </span>
      <Title>{positionLabel(lane)} 라인으로 옮길까요?</Title>
    </div>
    <Actions>
      <button type="button" onClick={onClose} className={buttonClass("ghost")}>
        취소
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={onConfirm}
        className={buttonClass("primary")}
      >
        옮기기
      </button>
    </Actions>
  </Modal>
);

interface DeleteDialogProps {
  title: string;
  description: string;
  isPending: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteDialog = ({
  title,
  description,
  isPending,
  error,
  onClose,
  onConfirm,
}: DeleteDialogProps) => (
  <Modal label={title} isOpen onClose={onClose} panelClassName={MODAL_CLASS}>
    <Title>{title}</Title>
    <p className="mt-2 whitespace-pre-line text-[13.5px] leading-relaxed text-surface-subtle">
      {description}
    </p>
    <ErrorText message={error} />
    <Actions>
      <button type="button" onClick={onClose} className={buttonClass("ghost")}>
        돌아가기
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={onConfirm}
        className={buttonClass("danger")}
      >
        {isPending ? "삭제 중..." : "삭제"}
      </button>
    </Actions>
  </Modal>
);

interface StartChangeDialogProps {
  /** 표시용 문자열. 모바시면 "모바시" */
  from: { time: string; date: string | null };
  to: { time: string; date: string | null };
  notifyCount: number;
  isPending: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const StartChangeDialog = ({
  from,
  to,
  notifyCount,
  isPending,
  onClose,
  onConfirm,
}: StartChangeDialogProps) => (
  <Modal label="시작 시간 변경" isOpen onClose={onClose} panelClassName={MODAL_CLASS}>
    <Title>시작 시간을 바꿀까요?</Title>
    <div className="mt-3.5 flex flex-col gap-1">
      <TimeBox time={from.time} title="지금" caption={from.date} />
      <DownArrow />
      <TimeBox time={to.time} title="바꿀 시간" caption={to.date} />
    </div>
    <p className="mt-3.5 rounded-lg border border-surface-accentBorder bg-surface-field px-3 py-2.5 text-[13px] text-surface-subtle">
      바꾸면 <b className="text-surface-heading">신청자 {notifyCount}명</b>에게 디스코드 DM으로
      알려요.
    </p>
    <Actions>
      <button type="button" onClick={onClose} className={buttonClass("ghost")}>
        돌아가기
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={onConfirm}
        className={buttonClass("primary")}
      >
        바꾸고 알리기
      </button>
    </Actions>
  </Modal>
);

const CardRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-center gap-2.5 border-t border-surface-rowLine py-3">
    <span className="w-16 shrink-0 text-[12.5px] text-surface-muted">{label}</span>
    <div className="flex min-w-0 items-center gap-2 text-sm font-bold text-surface-heading">
      {children}
    </div>
  </div>
);

interface EntryDialogProps {
  guildId: string;
  recruitId: number;
  entry: RecruitEntry;
  now: number;
  /** 운영진이면 남의 신청을 취소할 수 있다 */
  onCancelEntry: (() => void) | null;
  onClose: () => void;
}

export const EntryDialog = ({
  guildId,
  recruitId,
  entry,
  now,
  onCancelEntry,
  onClose,
}: EntryDialogProps) => {
  const {
    data: card,
    isLoading,
    isError,
    refetch,
  } = useRecruitEntryCard(guildId, recruitId, entry.memberId);
  const riotName = card?.riotName ?? entry.riotName;
  const riotTag = card?.riotTag ?? entry.riotTag;
  const soloTier = card?.soloTier ?? entry.soloTier;
  const division = card?.soloDivision ?? entry.soloDivision;
  const tier = isRecruitTier(soloTier) ? soloTier : null;

  const renderSeason = () => {
    if (isLoading) return <SkeletonBar className="my-3 h-12 w-full" />;
    if (isError || !card) {
      return (
        <div className="flex items-center justify-between gap-3 border-t border-surface-rowLine py-3 text-[13px] text-surface-muted">
          <p role="alert">내전 기록을 불러오지 못했어요.</p>
          <button type="button" onClick={() => refetch()} className={buttonClass("ghost", "sm")}>
            다시 시도
          </button>
        </div>
      );
    }
    return (
      <>
        {card.mostPicks.length > 0 && (
          <CardRow label={`모스트 ${card.mostPicks.length}`}>
            {card.mostPicks.map((pick) => (
              <span
                key={pick.champNameEng ?? pick.champName}
                className="flex w-12 flex-col items-center gap-1 text-[11.5px] font-normal text-surface-subtle"
              >
                {pick.champNameEng && <ChampIcon en={pick.champNameEng} size={36} rounded={8} />}
                <span className="w-full truncate text-center">{pick.champName}</span>
              </span>
            ))}
          </CardRow>
        )}
        <CardRow label="일반내전">
          <span className="tabular-nums">{card.games}판</span>
          <span className="text-[12.5px] font-normal text-surface-subtle">이번 시즌</span>
        </CardRow>
      </>
    );
  };

  return (
    <Modal
      label={`${entry.displayName} 신청 정보`}
      isOpen
      onClose={onClose}
      panelClassName={MODAL_CLASS}
    >
      <div className="mb-3.5 flex items-center gap-3 pr-8">
        <Avatar src={entry.avatarUrl} name={entry.displayName} size={44} />
        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold text-surface-heading">{entry.displayName}</h2>
          {riotName && (
            <span className="block truncate text-[12.5px] text-surface-muted">
              {riotName}#{riotTag}
            </span>
          )}
        </div>
      </div>
      <CardRow label="솔로랭크">
        <TierEmblem tier={tier} size="sm" />
        {tier ? `${TIER_LABEL[tier]}${division ? ` ${division}` : ""}` : "언랭크"}
      </CardRow>
      {renderSeason()}
      {entry.timeConflicts.length > 0 && (
        <CardRow label="겹치는 신청">
          <ul className="flex min-w-0 flex-col gap-1 text-[13px] font-normal text-redText">
            {entry.timeConflicts.map((conflict) => (
              <li key={conflict.recruitId} className="truncate">
                {dayTimeLabel(conflict.startDate, now)} {conflict.title}
              </li>
            ))}
          </ul>
        </CardRow>
      )}
      <div className="mt-1 flex flex-col gap-2">
        {riotName && riotTag && (
          <Link href={summonerPath(riotName, riotTag)} className={buttonClass("ghost")}>
            전적 보기
          </Link>
        )}
        {onCancelEntry && (
          <button
            type="button"
            onClick={onCancelEntry}
            className="h-9 rounded-lg text-[13px] font-semibold text-redText transition-colors hover:bg-redText/10"
          >
            운영진으로 신청 취소
          </button>
        )}
      </div>
    </Modal>
  );
};
