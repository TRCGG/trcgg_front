import React from "react";

interface Props {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  // 모바일(<640px)에서 제목과 rightSlot을 2행으로 분리한다.
  // 필터가 많아 한 행에 넣으면 제목이 여러 줄로 접히는 카드에서 사용.
  stackOnMobile?: boolean;
  children: React.ReactNode;
}

const SectionCard = ({ title, subtitle, rightSlot, stackOnMobile, children }: Props) => (
  <section className="overflow-hidden rounded-xl border border-surface-cardBorder bg-surface-card">
    <div
      className={`flex min-h-[52px] gap-3 border-b border-surface-rowLine px-4 py-3 ${
        stackOnMobile
          ? "flex-col items-stretch sm:flex-row sm:items-center sm:justify-between"
          : "items-center justify-between"
      }`}
    >
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold text-surface-heading">{title}</h2>
        {subtitle && <div className="mt-0.5 text-xs text-surface-muted">{subtitle}</div>}
      </div>
      {rightSlot}
    </div>
    {children}
  </section>
);

export default SectionCard;
