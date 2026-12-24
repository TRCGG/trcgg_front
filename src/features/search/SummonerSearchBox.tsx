import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import useClickOutside from "@/hooks/common/useClickOutside";
import useUserSearchController from "@/hooks/searchUserList/useUserSearchController";

interface SummonerSearchBoxProps {
  guildId: string;
  isFavorite: (riotName: string, riotTag: string) => boolean;
  onToggleFavorite: (riotName: string, riotTag: string) => void;
}

const PANEL_CLASS =
  "absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-surface-cardBorder bg-surface-card shadow-[0_24px_48px_theme(colors.black/0.45)] animate-fadeIn motion-reduce:animate-none";

/** 메인 화면의 큰 검색창과 자동완성 목록. */
const SummonerSearchBox = ({ guildId, isFavorite, onToggleFavorite }: SummonerSearchBoxProps) => {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { users, isLoading, isError, handleSearchButtonClick } = useUserSearchController(
    searchTerm,
    guildId
  );

  useClickOutside(containerRef, () => setIsFocused(false));

  const goToSummoner = (riotName: string, riotTag: string) => {
    router.push(`/summoners/${encodeURIComponent(riotName)}/${encodeURIComponent(riotTag)}`);
  };

  const isTooShort = searchTerm !== "" && searchTerm.length < 2;
  const showPanel = isFocused && searchTerm.length >= 2 && !isLoading;

  const panel = (() => {
    if (!showPanel) return null;
    if (isError) {
      return (
        <div className={PANEL_CLASS}>
          <p role="alert" className="px-4 py-5 text-center text-sm text-redText">
            검색에 실패했습니다. 잠시 후 다시 시도해 주세요.
          </p>
        </div>
      );
    }
    if (users.length === 0) return null;
    return (
      <div className={PANEL_CLASS}>
        <ul className="max-h-[360px] overflow-y-auto py-1">
          {users.map((user) => {
            const starred = isFavorite(user.riotName, user.riotNameTag);
            const fullName = `${user.riotName}#${user.riotNameTag}`;
            return (
              <li
                key={user.playerCode}
                className="flex items-center pr-2 transition-colors hover:bg-surface-hoverBg"
              >
                <button
                  type="button"
                  onClick={() => goToSummoner(user.riotName, user.riotNameTag)}
                  className="flex h-11 min-w-0 flex-1 items-center gap-1.5 pl-4 text-left text-sm focus-visible:bg-surface-hoverBg focus-visible:outline-none"
                >
                  <span className="truncate font-medium text-surface-heading">{user.riotName}</span>
                  <span className="shrink-0 text-surface-muted">#{user.riotNameTag}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={starred}
                  aria-label={starred ? `${fullName} 즐겨찾기 해제` : `${fullName} 즐겨찾기 추가`}
                  title={starred ? "즐겨찾기 해제" : "즐겨찾기"}
                  onClick={() => onToggleFavorite(user.riotName, user.riotNameTag)}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors hover:bg-surface-chip focus-visible:outline focus-visible:outline-2 focus-visible:outline-blueText"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    strokeWidth={1.6}
                    strokeLinejoin="round"
                    className={`h-4 w-4 transition-colors ${
                      starred
                        ? "fill-blueText stroke-blueText"
                        : "fill-transparent stroke-surface-muted hover:stroke-surface-heading"
                    }`}
                  >
                    <path d="M12 2l2.9 6.3 6.9.7-5.1 4.6 1.4 6.8L12 17.8 5.9 20.4l1.4-6.8L2.2 9l6.9-.7z" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );
  })();

  return (
    <div ref={containerRef} className="relative">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          handleSearchButtonClick();
        }}
        className="flex h-14 items-center gap-3 rounded-[14px] border border-surface-chipBorder bg-surface-field pl-5 pr-2 shadow-[0_0_0_4px_theme(colors.blueText/0.06),0_24px_48px_theme(colors.black/0.35)] transition-colors focus-within:border-surface-accentBorder focus-within:shadow-[0_0_0_4px_theme(colors.blueText/0.14),0_24px_48px_theme(colors.black/0.35)] md:h-[60px] md:pl-[22px]"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5 shrink-0 text-surface-muted"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          aria-label="소환사 검색"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => setIsFocused(true)}
          placeholder="플레이어 이름#KR1"
          autoComplete="off"
          className="min-w-0 flex-1 border-none bg-transparent text-base text-surface-heading outline-none placeholder:text-surface-muted md:text-[17px]"
        />
        <button
          type="submit"
          className="h-10 shrink-0 rounded-[10px] bg-surface-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-surface-accentHover md:h-11 md:px-5"
        >
          검색
        </button>
      </form>
      {panel}
      {isTooShort && (
        // 아래 칩을 밀어내지 않도록 검색창과 칩 사이 여백(24px) 안에 띄운다.
        <p className="absolute left-1 top-full mt-1 text-[13px] leading-4 text-surface-muted">
          2글자 이상 입력해 주세요.
        </p>
      )}
    </div>
  );
};

export default SummonerSearchBox;
