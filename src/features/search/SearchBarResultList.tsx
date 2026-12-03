import { useRouter } from "next/router";
import { PlayerInfo } from "@/data/types/user";
import { SEARCH_PANEL_CLASS } from "./searchPanel";

interface Props {
  users: PlayerInfo[];
  isLoading: boolean;
  isError: boolean;
  enable: boolean;
  searchTerm: string;
}

const SearchBarResultList = ({ users, isLoading, isError, enable, searchTerm }: Props) => {
  const router = useRouter();

  if (!enable || isLoading || searchTerm.length < 2) return null;

  // 요청 실패와 "결과 없음"은 다른 상황이다. 예전엔 둘 다 조용히 사라져서
  // 서버가 죽어도 검색 결과가 없는 것처럼 보였다.
  if (isError) {
    return (
      <div className={SEARCH_PANEL_CLASS}>
        <p role="alert" className="px-4 py-5 text-center text-redText">
          검색에 실패했습니다. 잠시 후 다시 시도해 주세요.
        </p>
      </div>
    );
  }

  // 입력 중(디바운스 대기)에도 결과가 비므로, "결과 없음"을 띄우면 타이핑마다 깜빡인다.
  if (users.length === 0) return null;

  return (
    <div className={SEARCH_PANEL_CLASS}>
      <div className="px-4 pb-1 pt-3 text-xs text-surface-muted">소환사</div>
      <ul className="max-h-[360px] overflow-y-auto pb-1">
        {users.map((user) => (
          <li key={user.playerCode}>
            <button
              type="button"
              onClick={() =>
                router.push(
                  `/summoners/${encodeURIComponent(user.riotName)}/${encodeURIComponent(
                    user.riotNameTag
                  )}`
                )
              }
              className="flex h-10 w-full items-center gap-1.5 px-4 text-left transition-colors hover:bg-surface-hoverBg focus-visible:bg-surface-hoverBg focus-visible:outline-none"
            >
              <span className="truncate font-medium text-surface-heading">{user.riotName}</span>
              <span className="shrink-0 text-surface-muted">#{user.riotNameTag}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SearchBarResultList;
