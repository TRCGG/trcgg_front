import Link from "next/link";
import { useRouter } from "next/router";
import { ReactNode, useState } from "react";
import Toast from "@/components/ui/Toast";
import { TierEmblem } from "@/features/matchHistory/SoloRankPanel";
import { RIOT_LINK_PATH } from "@/features/mypage/riotLink/riotLinkPath";
import useNow from "@/hooks/common/useNow";
import useToastMessage from "@/hooks/common/useToastMessage";
import useRecruitActions from "@/hooks/recruit/useRecruitActions";
import { recruitListPath } from "@/hooks/recruit/useRecruitFilter";
import useRecruits from "@/hooks/recruit/useRecruits";
import type { LanePosition } from "@/data/types/h2h";
import { RecruitDetail, RecruitEntry } from "@/data/types/recruit";
import copyText from "@/utils/clipboard";
import {
  ApplyDialog,
  CancelDialog,
  ConflictDialog,
  DeleteDialog,
  EntryDialog,
  LaneMoveDialog,
} from "./RecruitDialogs";
import { recruitErrorMessage } from "./recruitErrors";
import { conflictsOf } from "./recruitGroups";
import { CancelledPanel, LogPanel } from "./RecruitHistory";
import {
  applyBlockReason,
  conditionLabel,
  formatLabels,
  seatLabel,
  totalCapacity,
  typeLabel,
} from "./recruitMeta";
import RecruitSeatBoard from "./RecruitSeatBoard";
import { JoinSeat, seatedCount, vacancyText } from "./recruitSeats";
import {
  dateLabel,
  dayIndexOf,
  dayTimeLabel,
  relativeDay,
  timeOf,
  untilLabel,
} from "./recruitTime";
import {
  buttonClass,
  CARD_CLASS,
  Chevron,
  DotList,
  Lane,
  OverlapBadge,
  PrizeBanner,
  StatusPill,
  TypeTag,
} from "./RecruitUi";

type Dialog =
  | { kind: "apply"; seat: JoinSeat }
  | { kind: "cancel"; target: RecruitEntry | null }
  | { kind: "conflict"; lane: LanePosition | null }
  | { kind: "lane"; lane: LanePosition }
  | { kind: "entry"; entry: RecruitEntry }
  | { kind: "delete" };

const StartTime = ({ detail, now }: { detail: RecruitDetail; now: number }) => {
  if (!detail.startDate) {
    return (
      <div className="shrink-0">
        <div className="text-[13px] font-semibold text-surface-accentText">모이면 시작</div>
        <b className="mt-0.5 block text-4xl font-extrabold leading-[1.05] tracking-[-0.02em] text-surface-heading md:text-[44px]">
          모바시
        </b>
      </div>
    );
  }
  const day = dayIndexOf(detail.startDate);
  return (
    <div className="shrink-0">
      <div className="text-[13px] font-semibold text-surface-accentText">
        {dateLabel(day)} · {relativeDay(day, now)}
      </div>
      <div className="mt-0.5 flex items-baseline gap-2.5">
        <b className="text-4xl font-extrabold leading-[1.05] tabular-nums tracking-[-0.02em] text-surface-heading md:text-[44px]">
          {timeOf(detail.startDate)}
        </b>
        {!detail.isClosed && (
          <span className="text-sm text-surface-subtle">{untilLabel(detail.startDate, now)}</span>
        )}
      </div>
    </div>
  );
};

const Notice = ({
  text,
  caption,
  action,
}: {
  text: string;
  caption?: string;
  action?: ReactNode;
}) => (
  <div className={`${CARD_CLASS} mt-4 flex flex-wrap items-center gap-3.5 px-4 py-3.5`}>
    <div className="min-w-0 flex-1">
      <b className="block text-[14.5px] text-surface-heading">{text}</b>
      {caption && (
        <span className="mt-[3px] block text-[12.5px] text-surface-subtle">{caption}</span>
      )}
    </div>
    {action}
  </div>
);

const Progress = ({ detail }: { detail: RecruitDetail }) => {
  const capacity = totalCapacity(detail);
  const seated = seatedCount(detail);
  const waitCount = detail.wait?.entries.length ?? 0;
  return (
    <div className="mt-[22px]">
      <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
        <b className="text-[15px] text-surface-heading">{vacancyText(detail)}</b>
        {detail.teams.length > 1 && (
          <span className="flex flex-wrap gap-x-3 text-[12.5px] tabular-nums text-surface-muted">
            {detail.teams.map((team) => (
              <span key={team.teamNo}>
                {team.teamNo}경기{" "}
                <b className={team.isFull ? "text-surface-heading" : "text-surface-accentText"}>
                  {team.entries.length}
                </b>{" "}
                / {capacity / detail.teams.length}
              </span>
            ))}
          </span>
        )}
        <span className="ml-auto text-[13px] tabular-nums text-surface-muted">
          <b className="text-[22px] font-extrabold text-surface-heading">{seated}</b> / {capacity}
          {waitCount > 0 && ` · 대기 ${waitCount}`}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-rowLine">
        <div
          className="h-full rounded-full bg-surface-accent"
          style={{ width: `${Math.min(100, (seated / capacity) * 100)}%` }}
        />
      </div>
    </div>
  );
};

interface Props {
  guildId: string;
  detail: RecruitDetail;
}

const RecruitDetailView = ({ guildId, detail }: Props) => {
  const router = useRouter();
  const now = useNow();
  const toast = useToastMessage();
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const { apply, cancel, changeLane, move, remove } = useRecruitActions(guildId, detail.id);
  // 신청 가능 여부와 겹치는 내 신청은 상세가 아니라 목록 응답에만 실려 온다.
  const { data: openRecruits } = useRecruits(guildId, "open", !detail.isClosed);

  const listItem = openRecruits?.find((item) => item.id === detail.id);
  const applyBlock = listItem?.applyBlock ?? null;
  const conflicts = conflictsOf(listItem, openRecruits ?? []);
  const mine = detail.me.entry;
  const isBlocked =
    applyBlock === "riot-link-required" || applyBlock === "recruit-tier-not-eligible";
  const isBusy = apply.isPending || cancel.isPending || changeLane.isPending || move.isPending;
  const condition = conditionLabel(detail.condition);
  const emblemTier = detail.condition.minTier ?? detail.condition.maxTier;

  const close = () => {
    if (cancel.isError) cancel.reset();
    setDialog(null);
  };
  // 요청 중에 닫으면 취소한 줄 알지만 요청은 그대로 처리된다.
  const closeWhenIdle = () => !isBusy && close();
  const showError = (error: unknown) => {
    close();
    toast.show(recruitErrorMessage(error), { tone: "error" });
  };
  const done = (message: string) => () => {
    close();
    toast.show(message);
  };

  const handleJoin = (seat: JoinSeat) => {
    const { lane } = seat;
    if (mine) {
      if (lane) setDialog({ kind: "lane", lane });
      return;
    }
    if (conflicts.length > 0) {
      setDialog({ kind: "conflict", lane });
      return;
    }
    setDialog({ kind: "apply", seat });
  };

  const handleShare = async () => {
    // 여러 클랜에 속한 사람이 열어도 이 클랜의 모집이 보이도록 클랜을 함께 싣는다.
    const url = `${window.location.origin}/recruits/${detail.id}?guild=${encodeURIComponent(guildId)}`;
    try {
      await copyText(url);
      toast.show("링크를 복사했어요.");
    } catch {
      toast.show("링크를 복사하지 못했어요.", { tone: "error" });
    }
  };

  const handleRemove = () =>
    remove.mutate(undefined, { onSuccess: () => router.replace("/recruits") });

  const entryCount = seatedCount(detail) + (detail.wait?.entries.length ?? 0);

  const renderNotice = () => {
    if (detail.isClosed) {
      return (
        <Notice
          text="종료된 모집이에요"
          caption={
            detail.endMatchId
              ? "리플레이가 올라와서 종료됐어요"
              : `${dayTimeLabel(detail.closeDate, now)}에 종료됐어요`
          }
        />
      );
    }
    if (mine) {
      return (
        <div className={`${CARD_CLASS} mt-4 flex items-center gap-3.5 px-4 py-3.5`}>
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-success/10 text-surface-success">
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <b className="block text-[15px] text-surface-heading">
              {mine.teamNo === null ? "대기 신청 완료" : "참가 신청 완료"}
            </b>
            <span className="mt-[3px] flex flex-wrap items-center gap-[5px] text-[12.5px] text-surface-subtle">
              <Lane lane={mine.lane} />
              {seatLabel(mine)}
              {(listItem?.myTimeConflicts.length ?? 0) > 0 && <OverlapBadge />}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDialog({ kind: "cancel", target: null })}
            className={buttonClass("ghost", "sm")}
          >
            신청 취소
          </button>
        </div>
      );
    }
    if (isBlocked && listItem) {
      return (
        <Notice
          text={applyBlockReason(listItem) ?? ""}
          action={
            applyBlock === "riot-link-required" && (
              <Link href={RIOT_LINK_PATH}>
                <a className={buttonClass("primary", "sm")}>라이엇 계정 연동</a>
              </Link>
            )
          }
        />
      );
    }
    return null;
  };

  const renderDialog = () => {
    switch (dialog?.kind) {
      case "apply":
        return (
          <ApplyDialog
            detail={detail}
            seat={dialog.seat}
            now={now}
            isPending={apply.isPending}
            onClose={closeWhenIdle}
            onConfirm={() =>
              apply.mutate(dialog.seat.lane, {
                onSuccess: done("신청했어요."),
                onError: showError,
              })
            }
          />
        );
      case "cancel":
        return (
          <CancelDialog
            detail={detail}
            target={dialog.target}
            isPending={cancel.isPending}
            error={cancel.isError ? recruitErrorMessage(cancel.error) : null}
            onClose={closeWhenIdle}
            onConfirm={(reason) =>
              cancel.mutate(
                { reason, memberId: dialog.target?.memberId },
                { onSuccess: done("신청을 취소했어요.") }
              )
            }
          />
        );
      case "conflict":
        return (
          <ConflictDialog
            detail={detail}
            lane={dialog.lane}
            conflicts={conflicts}
            now={now}
            isPending={move.isPending}
            onClose={closeWhenIdle}
            onMove={() =>
              move.mutate(
                { fromIds: conflicts.map((item) => item.id), lane: dialog.lane },
                { onSuccess: done("이 모집으로 옮겼어요."), onError: showError }
              )
            }
          />
        );
      case "lane":
        return (
          <LaneMoveDialog
            lane={dialog.lane}
            isPending={changeLane.isPending}
            onClose={closeWhenIdle}
            onConfirm={() =>
              changeLane.mutate(dialog.lane, {
                onSuccess: done("라인을 옮겼어요."),
                onError: showError,
              })
            }
          />
        );
      case "entry": {
        const { entry } = dialog;
        const canCancel = detail.me.canCancelOthers && !entry.isMe && !detail.isClosed;
        return (
          <EntryDialog
            guildId={guildId}
            recruitId={detail.id}
            entry={entry}
            now={now}
            onCancelEntry={canCancel ? () => setDialog({ kind: "cancel", target: entry }) : null}
            onClose={close}
          />
        );
      }
      case "delete":
        return (
          <DeleteDialog
            title="모집을 삭제할까요?"
            description={[
              `‘${detail.title}’의 신청·취소 기록과 참가 로그도 함께 지워지고 되돌릴 수 없어요.`,
              entryCount > 0 ? `지금 신청한 ${entryCount}명에게는 따로 알림이 가지 않아요.` : null,
            ]
              .filter(Boolean)
              .join("\n")}
            isPending={remove.isPending || remove.isSuccess}
            error={remove.isError ? recruitErrorMessage(remove.error) : null}
            onClose={close}
            onConfirm={handleRemove}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <nav
        aria-label="현재 위치"
        className="flex items-center gap-1.5 text-[12.5px] text-surface-muted"
      >
        <Link href={recruitListPath()}>
          <a className="shrink-0 hover:text-surface-heading">게임모집</a>
        </Link>
        <Chevron className="-rotate-90" />
        <span className="truncate text-surface-subtle">{detail.title}</span>
      </nav>

      <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
        <StartTime detail={detail} now={now} />
        <div className="min-w-0 flex-1 md:border-l md:border-surface-cardBorder md:pl-6">
          <div className="flex gap-1.5">
            <TypeTag>{typeLabel(detail)}</TypeTag>
            <StatusPill status={detail.status} />
          </div>
          <h1 className="mt-2 break-words text-2xl font-extrabold tracking-[-0.01em] text-surface-heading">
            {detail.title}
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {detail.me.canEdit && (
            <>
              {!detail.isClosed && (
                <Link href={`/recruits/${detail.id}/edit`}>
                  <a className={buttonClass("ghost", "sm")}>수정</a>
                </Link>
              )}
              <button
                type="button"
                onClick={() => setDialog({ kind: "delete" })}
                className={buttonClass("ghost", "sm")}
              >
                삭제
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleShare}
            className={`${buttonClass("ghost", "sm")} ml-auto`}
          >
            공유
          </button>
        </div>
      </div>

      <DotList
        className="mt-3.5 text-[13.5px] text-primary1"
        items={[
          ...formatLabels(detail),
          condition && (
            <span className="inline-flex items-center gap-1.5">
              <TierEmblem tier={emblemTier} size="sm" />
              {condition}
            </span>
          ),
          !detail.startDate && !detail.isClosed && `${dayTimeLabel(detail.closeDate, now)} 종료`,
          <span key="host">
            <span className="mr-1.5 text-surface-muted">주최</span>
            {detail.createdBy.displayName}
          </span>,
        ].filter(Boolean)}
      />

      {detail.prize && <PrizeBanner prize={detail.prize} recruitType={detail.recruitType} />}
      <Progress detail={detail} />
      {renderNotice()}

      <RecruitSeatBoard
        detail={detail}
        canJoin={!detail.isClosed && !isBlocked}
        busy={isBusy}
        onJoin={handleJoin}
        onOpenEntry={(entry) => setDialog({ kind: "entry", entry })}
      />

      <div className="mt-6">
        <CancelledPanel cancels={detail.cancels} />
        <LogPanel guildId={guildId} recruitId={detail.id} />
      </div>

      {renderDialog()}
      <Toast toast={toast} />
    </>
  );
};

export default RecruitDetailView;
