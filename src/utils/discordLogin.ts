import { setDemoMode } from "@/demo/demoMode";
import { saveLoginReturnPath, takeLoginReturnPath } from "@/utils/loginReturnPath";

/**
 * 데모 모드는 sessionStorage에 남아 OAuth 리다이렉트 뒤에도 유지되므로, 끄지 않으면
 * 로그인하고 돌아와도 /api/auth/me를 데모 어댑터가 받아 비로그인으로 보인다.
 */
const redirectToLogin = () => {
  setDemoMode(false);
  window.location.href = `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/login`;
};

const startDiscordLogin = () => {
  // 앞서 취소한 로그인이 남긴 경로로 이동하지 않게 비운다.
  takeLoginReturnPath();
  redirectToLogin();
};

export const startDiscordLoginFrom = (returnPath: string) => {
  saveLoginReturnPath(returnPath);
  redirectToLogin();
};

export default startDiscordLogin;
