/** 저장소를 막은 브라우저에서는 `localStorage`라고 적는 것만으로 예외가 난다. */
export const readLocal = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const writeLocal = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // 저장하지 못하면 이번 방문에서만 유지된다.
  }
};

export const readSession = (key: string): string | null => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
};
