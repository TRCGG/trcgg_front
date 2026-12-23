import { ReactNode } from "react";

interface Props {
  title: string;
  description?: ReactNode;
}

const StatPageTitle = ({ title, description }: Props) => (
  <div>
    <h1 className="text-[26px] font-semibold tracking-[-0.4px] text-surface-heading">{title}</h1>
    {description && <p className="mt-2 text-sm leading-[1.6] text-surface-muted">{description}</p>}
  </div>
);

export default StatPageTitle;
