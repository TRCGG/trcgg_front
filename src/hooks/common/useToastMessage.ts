import { useCallback, useEffect, useRef, useState } from "react";

const TOAST_MS = 1800;

/** 잠깐 보였다 사라지는 안내 문구. 새 문구가 오면 타이머를 다시 잰다. */
const useToastMessage = () => {
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((next: string) => {
    if (timer.current) clearTimeout(timer.current);
    setMessage(next);
    timer.current = setTimeout(() => setMessage(""), TOAST_MS);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  return { message, show };
};

export default useToastMessage;
