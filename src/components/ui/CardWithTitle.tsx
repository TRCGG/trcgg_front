import { ReactNode } from "react";

interface Props {
  title: string;
  /** 제목 줄 오른쪽에 두는 보조 요소(정렬 토글 등) */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

const CardWithTitle = ({ title, action, children, className }: Props) => (
  <div className={`rounded-xl border border-surface-cardBorder bg-surface-card ${className || ""}`}>
    <div className="flex min-h-[52px] items-center justify-between gap-3 border-b border-surface-rowLine px-4 py-3">
      <h2 className="text-[15px] font-semibold text-surface-heading">{title}</h2>
      {action}
    </div>
    <div className="flex flex-col p-3 text-primary1">{children}</div>
  </div>
);

export default CardWithTitle;
