import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FrequentOpponent } from "@/data/types/h2h";
import { getFrequentOpponents } from "@/services/h2h";
import { STALE_TIME } from "@/constants/staleTime";
import LaneIcon from "./LaneIcon";

interface Selected {
  riotName: string;
  riotNameTag?: string;
}

interface Props {
  /** 기준 유저(나) */
  guildId?: string;
  meName: string;
  meTag?: string;
  /** 현재 선택된 상대 표시값 */
  value?: string;
  placeholder?: string;
  showClear?: boolean;
  onSelect: (opponent: Selected) => void;
  onClear?: () => void;
}

const parseInput = (value: string): Selected | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const [name, tag] = trimmed.split("#");
  if (!name.trim()) return null;
  return { riotName: name.trim(), riotNameTag: tag?.trim() || undefined };
};

const OpponentSearchInput = ({
  guildId,
  meName,
  meTag,
  value = "",
  placeholder = "맞상대 검색",
  showClear = false,
  onSelect,
  onClear,
}: Props) => {
  const [input, setInput] = useState(value);
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);

  // 선택된 상대(value)가 바뀌면 입력값 동기화
  useEffect(() => {
    setInput(value);
  }, [value]);

  // 입력 디바운스
  useEffect(() => {
    const t = setTimeout(() => setDebounced(input.trim()), 250);
    return () => clearTimeout(t);
  }, [input]);

  const { data, isFetching } = useQuery<FrequentOpponent[]>({
    queryKey: ["h2hAutocomplete", guildId, meName, meTag, debounced],
    queryFn: () =>
      getFrequentOpponents(guildId!, meName, { riotNameTag: meTag, q: debounced, limit: 8 }),
    enabled: open && !!guildId && !!meName && debounced.length >= 1,
    staleTime: STALE_TIME.MINUTE_1,
  });

  const results: FrequentOpponent[] = data ?? [];
  const showDropdown = open && debounced.length >= 1;

  const choose = (opponent: Selected) => {
    onSelect(opponent);
    setInput(`${opponent.riotName}${opponent.riotNameTag ? `#${opponent.riotNameTag}` : ""}`);
    setOpen(false);
  };

  const handleEnter = () => {
    if (results.length > 0) {
      const o = results[0];
      choose({ riotName: o.riotName, riotNameTag: o.riotNameTag });
      return;
    }
    const parsed = parseInput(input);
    if (parsed) {
      onSelect(parsed);
      setOpen(false);
    }
  };

  return (
    <div className="relative">
      <div className="flex h-10 items-center gap-2 rounded-[10px] border border-surface-chipBorder bg-surface-field px-3 transition-colors focus-within:border-blueText">
        <svg
          viewBox="0 0 24 24"
          width={16}
          height={16}
          className="shrink-0 fill-surface-muted"
          aria-hidden="true"
        >
          <path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5zM10 14a4 4 0 1 1 0-8 4 4 0 0 1 0 8z" />
        </svg>
        <input
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          // 드롭다운 항목은 onMouseDown에서 preventDefault로 포커스를 유지하므로
          // 항목 클릭 시엔 blur가 발생하지 않는다. 바깥 클릭이면 닫는다.
          onBlur={() => setOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleEnter();
            if (e.key === "Escape") setOpen(false);
          }}
          placeholder={placeholder}
          className="min-w-0 flex-1 border-none bg-transparent font-[inherit] text-base text-surface-heading md:text-[13.5px] outline-none placeholder:text-surface-muted"
        />
        {showClear && (
          <button
            type="button"
            aria-label="지우기"
            className="flex items-center rounded border-none bg-transparent p-0 text-surface-muted transition-colors hover:text-surface-heading"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setInput("");
              setDebounced("");
              setOpen(false);
              onClear?.();
            }}
          >
            <svg
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {showDropdown && (
        <div className="absolute inset-x-0 top-[calc(100%+4px)] z-20 max-h-80 overflow-y-auto overflow-x-hidden rounded-xl border border-surface-cardBorder bg-surface-card p-1 shadow-[0_16px_32px_theme(colors.black/0.45)]">
          {results.length > 0 ? (
            results.map((o) => (
              <button
                key={o.puuid}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose({ riotName: o.riotName, riotNameTag: o.riotNameTag })}
                className="flex h-10 w-full items-center gap-2 rounded-lg border-0 bg-transparent px-2.5 text-left transition-colors hover:bg-surface-hoverBg"
              >
                <LaneIcon position={o.mainLane} size={16} />
                <span className="flex-1 truncate text-sm text-surface-heading">
                  <b>{o.riotName}</b>
                  <span className="ml-1 text-surface-muted">#{o.riotNameTag}</span>
                </span>
                <span className="shrink-0 text-xs tabular-nums text-surface-muted">
                  {o.matchups}판
                </span>
              </button>
            ))
          ) : (
            <div className="px-3 py-3 text-center text-xs text-surface-muted">
              {isFetching ? "검색 중..." : "맞붙은 기록이 있는 상대가 없어요"}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OpponentSearchInput;
