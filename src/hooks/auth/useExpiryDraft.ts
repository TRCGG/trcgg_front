import { useEffect, useRef } from "react";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import { onSessionExpiring } from "@/hooks/auth/sessionExpiry";

interface Options<T> {
  /** 화면과 대상(글 번호 등)을 가리키는 이름 */
  name: string;
  values: T;
  isDirty: boolean;
  /** 서버에서 받은 값으로 폼을 채우는 화면은 다 채운 뒤에 true로 바꾼다. */
  isReady?: boolean;
  onRestore: (values: T) => void;
}

const takeDraft = <T>(key: string): T | null => {
  try {
    const raw = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

/** 작성 중 로그인이 만료되면 입력값을 이 탭에 남기고, 같은 사람이 다시 로그인해 돌아오면 되살린다. */
const useExpiryDraft = <T>({ name, values, isDirty, isReady = true, onRestore }: Options<T>) => {
  const { userId } = useGuildManagement();
  const key = userId ? `gmok:draft:${name}:${userId}` : null;
  const latest = useRef({ key, values, isDirty, onRestore });

  useEffect(() => {
    latest.current = { key, values, isDirty, onRestore };
  });

  useEffect(
    () =>
      onSessionExpiring(() => {
        const draft = latest.current;
        if (!draft.key || !draft.isDirty) return false;
        try {
          sessionStorage.setItem(draft.key, JSON.stringify(draft.values));
          return true;
        } catch {
          return false;
        }
      }),
    []
  );

  useEffect(() => {
    if (!key || !isReady) return;
    const draft = takeDraft<T>(key);
    if (draft) latest.current.onRestore(draft);
  }, [key, isReady]);
};

export default useExpiryDraft;
