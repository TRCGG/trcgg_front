interface Props {
  title: string;
  description: string;
}

const ClanPageHeader = ({ title, description }: Props) => (
  <div className="pb-2">
    <h1 className="text-[26px] font-semibold tracking-[-0.4px] text-surface-heading">{title}</h1>
    <p className="mt-2 text-sm leading-[1.6] text-surface-muted">{description}</p>
  </div>
);

export default ClanPageHeader;
