import SortHeaderButton, { SortBy, SortOrder } from "./SortHeaderButton";

interface Props {
  sortBy: SortBy;
  sortOrder: SortOrder;
  onSort: (column: SortBy) => void;
}

const UserRankHeader = ({ sortBy, sortOrder, onSort }: Props) => {
  const sortProps = { sortBy, sortOrder, onSort };
  return (
    <>
      <span className="w-5 shrink-0 text-center">#</span>
      <span aria-hidden="true" className="w-8 shrink-0 sm:w-9" />
      <span className="min-w-0 flex-1">소환사</span>
      <SortHeaderButton column="kda" label="KDA" className="w-12 sm:w-16" {...sortProps} />
      <SortHeaderButton
        column="totalGames"
        label="전적"
        className="w-[92px] sm:w-40"
        {...sortProps}
      />
      <SortHeaderButton column="winRate" label="승률" className="w-14 sm:w-16" {...sortProps} />
    </>
  );
};

export default UserRankHeader;
