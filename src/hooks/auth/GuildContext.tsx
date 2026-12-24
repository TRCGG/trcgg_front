import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { readLocal, writeLocal } from "@/utils/browserStorage";

interface GuildState {
  /** Base64 인코딩된 선택 길드 ID */
  guildId: string;
  setGuildId: (encodedGuildId: string) => void;
  /** 저장하지 않고 화면용 선택만 바꾼다. 재로그인 시 저장된 선택으로 돌아가야 해서 분리했다 */
  resolveGuildId: (encodedGuildId: string) => void;
  /** 선택이 아직 staleGuildId일 때만 바꾼다. 같은 순간에 다른 곳이 정한 선택을 덮어쓰지 않는다 */
  replaceStaleGuildId: (staleGuildId: string, encodedGuildId: string) => void;
}

const GuildContext = createContext<GuildState>({
  guildId: "",
  setGuildId: () => {},
  resolveGuildId: () => {},
  replaceStaleGuildId: () => {},
});

export const GuildProvider = ({ children }: { children: ReactNode }) => {
  const [guildId, setGuildIdState] = useState("");

  // localStorage를 렌더 중 읽으면 SSR에서 터지므로 마운트 후 복원한다.
  useEffect(() => {
    const saved = readLocal("guildId");
    if (saved) setGuildIdState(saved);
  }, []);

  const setGuildId = useCallback((encodedGuildId: string) => {
    writeLocal("guildId", encodedGuildId);
    setGuildIdState(encodedGuildId);
  }, []);

  const resolveGuildId = useCallback((encodedGuildId: string) => {
    setGuildIdState(encodedGuildId);
  }, []);

  const replaceStaleGuildId = useCallback((staleGuildId: string, encodedGuildId: string) => {
    setGuildIdState((current) => (current === staleGuildId ? encodedGuildId : current));
  }, []);

  // 인라인 객체를 넘기면 렌더마다 참조가 바뀌어 소비자가 모두 리렌더된다.
  const value = useMemo(
    () => ({ guildId, setGuildId, resolveGuildId, replaceStaleGuildId }),
    [guildId, setGuildId, resolveGuildId, replaceStaleGuildId]
  );

  return <GuildContext.Provider value={value}>{children}</GuildContext.Provider>;
};

export const useGuildContext = (): GuildState => useContext(GuildContext);
