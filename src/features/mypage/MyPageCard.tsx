import { ReactNode } from "react";

interface Props {
  titleId: string;
  title: ReactNode;
  children: ReactNode;
  footer: ReactNode;
}

/** 마이페이지 카드. 두 카드의 하단 줄 높이를 맞추려고 footer를 맨 아래로 민다. */
const MyPageCard = ({ titleId, title, children, footer }: Props) => (
  <section
    aria-labelledby={titleId}
    className="flex flex-col rounded-[14px] border border-surface-cardBorder bg-surface-card px-6 py-[22px]"
  >
    <h2
      id={titleId}
      className="mb-3.5 flex h-[30px] items-center text-[15px] font-semibold text-surface-heading"
    >
      {title}
    </h2>
    {children}
    <div className="mt-auto flex h-[51px] items-center gap-2 border-t border-surface-rowLine pt-3.5">
      {footer}
    </div>
  </section>
);

export default MyPageCard;
