import Link from "next/link";
import LoadError from "@/components/ui/LoadError";
import { HighlightCategory, Highlights } from "@/data/types/leaderboard";

interface Props {
  highlights: Highlights | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

const CATEGORIES: { key: HighlightCategory; label: string }[] = [
  { key: "kills", label: "최다 킬" },
  { key: "assists", label: "최다 어시스트" },
  { key: "championDamage", label: "챔피언 피해량" },
  { key: "visionScore", label: "시야 점수" },
  { key: "damageTaken", label: "받은 피해량" },
  { key: "buildingDamage", label: "건물 피해량" },
];

const GRID_CLASS = "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mt-3.5";

const splashUrl = (champNameEng: string) =>
  `https://ddragon.leagueoflegends.com/cdn/img/champion/loading/${champNameEng}_0.jpg`;

const summonerHref = (riotName: string, riotNameTag: string) =>
  `/summoners/${encodeURIComponent(riotName)}/${encodeURIComponent(riotNameTag)}`;

const shortDate = (date: string) => {
  const [, m, d] = date.split("-").map(Number);
  return `${m}월 ${d}일`;
};

const HighlightCards = ({ highlights, isLoading, isError, onRetry }: Props) => {
  if (isError) {
    return <LoadError message="명장면을 불러오지 못했어요" onRetry={onRetry} />;
  }
  if (isLoading || !highlights) {
    return (
      <div className={GRID_CLASS}>
        {CATEGORIES.map(({ key }) => (
          <div
            key={key}
            className="h-[168px] sm:h-[250px] animate-pulse rounded-xl border border-surface-cardBorder bg-surface-card motion-reduce:animate-none"
          />
        ))}
      </div>
    );
  }

  return (
    <div className={GRID_CLASS}>
      {CATEGORIES.map(({ key, label }) => {
        const { value, entries } = highlights[key];
        const [top] = entries;
        return (
          <div
            key={key}
            className="group relative h-[168px] sm:h-[250px] overflow-hidden rounded-xl border border-surface-cardBorder bg-surface-card"
          >
            {top && (
              <div
                className="absolute inset-0 bg-cover bg-top transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                style={{ backgroundImage: `url(${splashUrl(top.champion.champNameEng)})` }}
              />
            )}
            <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-surface-card from-35% to-transparent" />
            {top && (
              // 카드 전체를 누를 수 있게 덮는다. 같은 곳으로 가는 이름 링크가 있어 탭 순서·스크린리더에서는 뺀다.
              <Link
                href={summonerHref(top.riotName, top.riotNameTag)}
                aria-hidden="true"
                tabIndex={-1}
                className="absolute inset-0"
              >
                <span className="sr-only">{top.riotName} 전적 보기</span>
              </Link>
            )}
            <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 flex flex-col gap-0.5">
              <span className="text-xs font-medium text-surface-accentText">{label}</span>
              <span className="text-2xl font-semibold leading-tight text-surface-heading tabular-nums">
                {value === null ? "-" : value.toLocaleString()}
              </span>
              {top ? (
                <>
                  <div className="flex items-baseline gap-1 min-w-0 whitespace-nowrap">
                    <Link
                      href={summonerHref(top.riotName, top.riotNameTag)}
                      title={`${top.riotName}#${top.riotNameTag} 전적 보기`}
                      className="pointer-events-auto min-w-0 truncate text-xs font-semibold text-surface-heading transition-colors hover:text-blueText"
                    >
                      {top.riotName}
                    </Link>
                    {entries.length > 1 && (
                      <span className="shrink-0 text-[11px] text-surface-muted">
                        외 {entries.length - 1}명
                      </span>
                    )}
                  </div>
                  <span className="truncate text-xs text-surface-muted">
                    {top.champion.champName} · {shortDate(top.registeredDate)}
                  </span>
                </>
              ) : (
                <span className="text-xs text-surface-muted">기록 없음</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default HighlightCards;
