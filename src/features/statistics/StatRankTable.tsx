import { ReactNode } from "react";
import SkeletonBar from "@/components/ui/SkeletonBar";

export type StatRankStatus = "loading" | "error" | "empty" | "ready";

interface Props {
  header: ReactNode;
  status: StatRankStatus;
  emptyText: string;
  children: ReactNode;
}

/** 열 제목 칸과 열 너비를 맞춰야 해서, 행 가로 배치는 이 클래스를 함께 쓴다. */
export const RANK_ROW = "flex items-center gap-1.5 px-3 sm:gap-3.5 sm:px-4";

const SKELETON_ROWS = Array.from({ length: 8 }, (_, i) => i);

const Message = ({ tone, children }: { tone: "muted" | "error"; children: ReactNode }) => (
  <p
    role={tone === "error" ? "alert" : undefined}
    className={`px-4 py-12 text-center text-sm ${
      tone === "error" ? "text-redText" : "text-surface-muted"
    }`}
  >
    {children}
  </p>
);

const StatRankTable = ({ header, status, emptyText, children }: Props) => {
  const body = (() => {
    if (status === "loading") {
      return (
        <ul aria-busy="true" aria-label="불러오는 중">
          {SKELETON_ROWS.map((i) => (
            <li
              key={i}
              className={`${RANK_ROW} h-[60px] border-t border-surface-rowLine first:border-t-0`}
            >
              <SkeletonBar className="h-3.5 w-5" />
              <SkeletonBar className="h-8 w-8 rounded-lg" />
              <SkeletonBar className="h-3.5 w-28" />
              <SkeletonBar className="ml-auto h-3.5 w-40" />
            </li>
          ))}
        </ul>
      );
    }
    if (status === "error") return <Message tone="error">데이터를 불러오지 못했습니다.</Message>;
    if (status === "empty") return <Message tone="muted">{emptyText}</Message>;
    return children;
  })();

  return (
    <div className="overflow-hidden rounded-xl border border-surface-cardBorder bg-surface-card">
      <div
        className={`${RANK_ROW} h-10 border-b border-surface-rowLine bg-surface-tableHead text-xs text-surface-muted`}
      >
        {header}
      </div>
      {body}
    </div>
  );
};

export default StatRankTable;
