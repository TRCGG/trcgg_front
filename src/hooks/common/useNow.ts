import { useEffect, useState } from "react";

/** "3시간 뒤" 같은 상대 시각이 화면을 켜 둔 동안에도 맞도록 주기적으로 갱신한다. */
const useNow = (intervalMs = 60 * 1000) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);

  return now;
};

export default useNow;
