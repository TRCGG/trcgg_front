interface Props {
  riotName: string;
  riotTag?: string;
}

const EmptySearchResultCard = ({ riotName, riotTag }: Props) => (
  <main className="mt-14">
    <section className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-surface-cardBorder bg-surface-card px-4 py-10 text-center">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="mb-1 h-10 w-10 text-surface-muted"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4.35-4.35" />
      </svg>
      <p className="text-[15px] font-semibold text-surface-heading">검색 결과가 없습니다</p>
      <p className="text-[13px] text-surface-muted">
        해당 클랜 내 &quot;{riotName}
        {riotTag ? ` #${riotTag}` : ""}&quot; 기록을 찾지 못했습니다.
      </p>
    </section>
  </main>
);

export default EmptySearchResultCard;
