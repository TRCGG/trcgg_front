import { toApiError } from "@/services/apiError";

// 백엔드는 409를 여러 뜻으로 쓰고 message로만 구분한다(loltrix_be src/services/riotLink.service.ts).
export const isAlreadyLinked = (error: unknown) => {
  const { status, message } = toApiError(error);
  return status === 409 && message.includes("already linked");
};

export const isIconMismatch = (error: unknown) => {
  const { status, message } = toApiError(error);
  return status === 409 && message.startsWith("Profile icon does not match");
};

export const riotLinkErrorMessage = (error: unknown): string => {
  const apiError = toApiError(error);
  if (apiError.status === 429) return "요청이 많아요. 1분 뒤에 다시 시도해 주세요.";
  if (apiError.status === 503) return "라이엇 서버가 응답하지 않아요. 잠시 후 다시 시도해 주세요.";
  if (apiError.status === 409) {
    return "이 계정으로 진행 중인 인증이 있어요. 잠시 후 다시 시도해 주세요.";
  }
  if (apiError.isNetworkError) return "연결이 원활하지 않아요. 잠시 후 다시 시도해 주세요.";
  return "문제가 생겼어요. 잠시 후 다시 시도해 주세요.";
};

export const ACCOUNT_NOT_FOUND = "계정을 찾지 못했어요. 이름과 태그를 다시 확인해 주세요.";
