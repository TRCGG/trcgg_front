// 백엔드는 로그인 뒤 항상 `/`로 보내므로, 돌아갈 페이지는 프론트가 기억한다.
const STORAGE_KEY = "gmok:login-return";

export const saveLoginReturnPath = (path: string) => {
  try {
    sessionStorage.setItem(STORAGE_KEY, path);
  } catch {
    // 저장하지 못하면 로그인 뒤 `/`에 머문다.
  }
};

export const takeLoginReturnPath = (): string | null => {
  try {
    const path = sessionStorage.getItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    return path;
  } catch {
    return null;
  }
};
