import { ReplayLog } from "@/data/types/replay";
import { formatTimeAgo } from "@/utils/parseTime";
import LoadError from "@/components/ui/LoadError";
import SkeletonBar from "@/components/ui/SkeletonBar";
import useNow from "@/hooks/common/useNow";
import { formatAbsoluteTime } from "@/features/donation/donationFormat";
import { REPLAY_CARD } from "./replayStyles";
import ReplayIcon from "./ReplayIcon";
import { DELETE_CLOSED_MESSAGE, isReplayDeleteClosed } from "./replayDeadline";

interface Props {
  replays: ReplayLog[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  canDelete: boolean;
  onCopy: (replayCode: string) => void;
  onDelete: (replay: ReplayLog) => void;
}

// 행 사이 선은 카드 안쪽 여백 안에서만 긋는다. 카드 끝까지 닿으면 표처럼 칸이 나뉘어 보인다.
const ROW = "flex h-[60px] items-center gap-3 border-t border-surface-rowLine";

const ICON_BUTTON =
  "grid h-8 w-8 place-items-center rounded-lg text-surface-muted transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText";

// 마우스로 볼 땐 행에 올렸을 때만 또렷해지고, 터치 기기에선 늘 보인다.
// focus-within으로 밝히면 삭제 창이 닫히며 돌려준 포커스 때문에 계속 밝게 남는다.
const REVEAL =
  "[@media(hover:hover)]:opacity-40 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100";

const SKELETON_ROWS = [0, 1, 2, 3, 4];

const RecentReplayCard = ({
  replays,
  isLoading,
  isError,
  onRetry,
  canDelete,
  onCopy,
  onDelete,
}: Props) => {
  const now = useNow();
  const body = (() => {
    if (isLoading) {
      return (
        <ul aria-busy="true" aria-label="최근 업로드 불러오는 중">
          {SKELETON_ROWS.map((i) => (
            <li key={i} className={ROW}>
              <div className="flex flex-1 flex-col gap-1.5">
                <SkeletonBar className="h-3.5 w-28" />
                <SkeletonBar className="h-3 w-40" />
              </div>
            </li>
          ))}
        </ul>
      );
    }
    if (isError)
      return <LoadError message="최근 업로드를 불러오지 못했습니다." onRetry={onRetry} />;
    if (replays.length === 0) {
      return (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <ReplayIcon name="file" className="h-6 w-6 text-surface-muted" strokeWidth={1.6} />
          <p className="text-sm text-surface-muted">아직 업로드한 리플레이가 없습니다.</p>
        </div>
      );
    }
    return (
      <ul>
        {replays.map((log) => {
          const isClosed = isReplayDeleteClosed(log, now);
          return (
            <li key={log.replayCode} className={`group ${ROW}`}>
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-baseline gap-2">
                  <span className="min-w-0 truncate text-sm font-medium text-surface-heading">
                    {log.createUser}
                  </span>
                  <time
                    dateTime={log.createDate}
                    title={formatAbsoluteTime(log.createDate)}
                    className="shrink-0 text-xs tabular-nums text-surface-muted"
                  >
                    {formatTimeAgo(log.createDate)}
                  </time>
                </div>
                <span className="mt-0.5 block truncate font-mono text-[11px] text-surface-muted">
                  {log.replayCode}
                </span>
              </div>
              <div className="flex shrink-0 gap-0.5">
                <button
                  type="button"
                  aria-label={`${log.replayCode} 코드 복사`}
                  title="코드 복사"
                  onClick={() => onCopy(log.replayCode)}
                  className={`${ICON_BUTTON} ${REVEAL} hover:bg-surface-hoverBg hover:text-surface-heading`}
                >
                  <ReplayIcon name="copy" className="h-3.5 w-3.5" />
                </button>
                {canDelete && (
                  <button
                    type="button"
                    aria-label={`${log.replayCode} 삭제`}
                    // disabled로 두면 폰에서 눌러도 못 지우는 이유를 알려 줄 수 없다.
                    aria-disabled={isClosed}
                    title={isClosed ? DELETE_CLOSED_MESSAGE : "삭제"}
                    onClick={() => onDelete(log)}
                    className={`${ICON_BUTTON} ${
                      isClosed
                        ? "cursor-not-allowed"
                        : `${REVEAL} hover:bg-redText/10 hover:text-redText`
                    }`}
                  >
                    {/* 버튼을 흐리게 하면 포커스 테두리까지 흐려진다. */}
                    <ReplayIcon
                      name="trash"
                      className={`h-3.5 w-3.5 ${isClosed ? "opacity-25" : ""}`}
                    />
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    );
  })();

  return (
    <section aria-labelledby="recent-replays-title" className={`${REPLAY_CARD} px-5 pb-2 pt-5`}>
      <h2 id="recent-replays-title" className="pb-2 text-[15px] font-semibold text-surface-heading">
        최근 업로드
        {!isLoading && replays.length > 0 && (
          <span className="ml-1.5 font-normal tabular-nums text-surface-muted">
            {replays.length}
          </span>
        )}
      </h2>
      {body}
      {canDelete && replays.length > 0 && (
        <p className="border-t border-surface-rowLine py-3 text-xs leading-relaxed text-surface-muted">
          일반내전 리플은 매일 오전 6시에 하루 단위로 집계되며, 집계된 날 오전 10시부터는 삭제할 수
          없습니다. 스크림·대회 리플은 기한 없이 삭제할 수 있습니다.
        </p>
      )}
    </section>
  );
};

export default RecentReplayCard;
