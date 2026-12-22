import { ReactNode, useId, useState } from "react";
import useRecruitLogs from "@/hooks/recruit/useRecruitLogs";
import { RecruitCancel } from "@/data/types/recruit";
import { LOG_LABEL, logText } from "./recruitLogText";
import { seatLabel } from "./recruitMeta";
import { dateTimeLabel } from "./recruitTime";
import { buttonClass, CARD_CLASS, Chevron } from "./RecruitUi";

const LOG_STEP = 10;

interface PanelProps {
  title: string;
  count: number;
  summary?: string;
  children: ReactNode;
}

/** 기본으로 닫혀 있고 머리줄을 누르면 펼쳐지는 카드 */
const CollapsiblePanel = ({ title, count, summary, children }: PanelProps) => {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  return (
    <section className={`${CARD_CLASS} mt-3 overflow-hidden`}>
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen((prev) => !prev)}
          className="flex w-full items-center gap-2.5 px-4 py-3.5 text-left text-[13px] transition-colors hover:bg-surface-rowHover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blueText"
        >
          <span className="shrink-0 text-[15px] font-bold text-surface-heading">{title}</span>
          <span className="shrink-0 tabular-nums text-surface-muted">{count}</span>
          {!open && summary && (
            <span className="hidden min-w-0 truncate text-surface-subtle sm:block">{summary}</span>
          )}
          <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-primary1">
            {open ? "접기" : "펼치기"}
            <Chevron className={open ? "rotate-180" : ""} />
          </span>
        </button>
      </h2>
      {open && (
        <div id={bodyId} className="border-t border-surface-rowLine">
          {children}
        </div>
      )}
    </section>
  );
};

export const CancelledPanel = ({ cancels }: { cancels: RecruitCancel[] }) => {
  if (cancels.length === 0) return null;
  return (
    <CollapsiblePanel title="취소한 사람" count={cancels.length}>
      <ul>
        {cancels.map((cancel) => (
          <li
            key={cancel.memberId}
            className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-surface-rowLine px-4 py-[11px] text-[13px] first:border-t-0"
          >
            <b className="font-semibold text-surface-subtle line-through decoration-primary3">
              {cancel.displayName}
            </b>
            <span className="text-[12.5px] text-surface-muted">{seatLabel(cancel)}</span>
            {cancel.reason && (
              <span className="min-w-0 break-all text-primary1">“{cancel.reason}”</span>
            )}
            <span className="ml-auto flex items-center gap-3 text-xs text-surface-muted">
              {cancel.cancelledBy
                ? `운영진 ${cancel.cancelledBy.displayName} 님이 취소`
                : "본인 취소"}
              <span className="tabular-nums">{dateTimeLabel(cancel.cancelDate)}</span>
            </span>
          </li>
        ))}
      </ul>
    </CollapsiblePanel>
  );
};

export const LogPanel = ({ guildId, recruitId }: { guildId: string; recruitId: number }) => {
  const { data: logs = [] } = useRecruitLogs(guildId, recruitId);
  const [visible, setVisible] = useState(LOG_STEP);
  if (logs.length === 0) return null;

  const last = logs[logs.length - 1];
  const rest = logs.length - visible;

  return (
    <CollapsiblePanel
      title="참가 로그"
      count={logs.length}
      summary={`${dateTimeLabel(last.createDate)} · ${last.actor?.displayName ?? "서버"} · ${LOG_LABEL[last.type]} · ${logText(last)}`}
    >
      <ul>
        {logs.slice(0, visible).map((log, index) => (
          <li
            // 로그에는 id가 없고 뒤에 덧붙기만 해 순번이 바뀌지 않는다.
            // eslint-disable-next-line react/no-array-index-key
            key={index}
            className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 border-t border-surface-rowLine px-4 py-2.5 text-[13px] first:border-t-0 md:grid-cols-[120px_110px_minmax(0,1fr)]"
          >
            <span className="text-[12.5px] tabular-nums text-surface-muted">
              {dateTimeLabel(log.createDate)}
            </span>
            <span className="truncate font-semibold text-primary1">
              {log.actor?.displayName ?? "서버"}
            </span>
            <span className="col-span-2 min-w-0 break-words text-primary1 md:col-span-1">
              <span
                className={`mr-2 inline-flex h-5 items-center rounded-[5px] px-[7px] text-[11.5px] font-bold ${
                  log.actor
                    ? "bg-surface-chip text-surface-subtle"
                    : "bg-surface-accentBg text-surface-accentText"
                }`}
              >
                {LOG_LABEL[log.type]}
              </span>
              {logText(log)}
            </span>
          </li>
        ))}
      </ul>
      {rest > 0 && (
        <div className="flex justify-center border-t border-surface-rowLine p-3">
          <button
            type="button"
            onClick={() => setVisible((prev) => prev + LOG_STEP)}
            className={buttonClass("ghost", "sm")}
          >
            더보기 <span className="tabular-nums text-surface-muted">({rest})</span>
          </button>
        </div>
      )}
    </CollapsiblePanel>
  );
};
