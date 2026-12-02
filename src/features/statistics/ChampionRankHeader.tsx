import SortHeaderButton, { SortBy, SortOrder } from "./SortHeaderButton";

interface Props {
  sortBy: SortBy;
  sortOrder: SortOrder;
  onSort: (column: SortBy) => void;
}

const ChampionRankHeader = ({ sortBy, sortOrder, onSort }: Props) => {
  const sortProps = { sortBy, sortOrder, onSort };
  return (
    <>
      <span className="w-5 shrink-0 text-center">#</span>
      <span aria-hidden="true" className="w-10 shrink-0 sm:w-11" />
      <span className="min-w-0 flex-1">챔피언</span>
      <span className="w-8 shrink-0 text-center sm:w-9">라인</span>
      <SortHeaderButton column="kda" label="KDA" className="w-12 sm:w-16" {...sortProps} />
      <SortHeaderButton column="totalGames" label="판수" className="w-12 sm:w-16" {...sortProps} />
      <SortHeaderButton column="winRate" label="승률" className="w-14 sm:w-16" {...sortProps} />
    </>
  );
};

export default ChampionRankHeader;
