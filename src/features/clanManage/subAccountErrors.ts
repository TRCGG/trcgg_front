import { toApiError } from "@/services/apiError";

const NOT_IN_CLAN = "이 클랜에 등록되지 않은 계정입니다. 클랜 전적이 있는 계정인지 확인해주세요.";

// 백엔드가 errorType을 구분해 주지 않아 영문 문구로 가른다. 문구가 바뀌면 아래 기본 안내로 떨어진다.
const LINK_MESSAGES: [RegExp, string][] = [
  [
    /Riot Account not found/i,
    "등록된 소환사를 찾을 수 없습니다. 닉네임과 태그를 다시 확인해주세요.",
  ],
  [/Cannot link the same account/i, "본계정과 같은 계정은 부계정으로 연결할 수 없습니다."],
  [/is not registered in this guild/i, NOT_IN_CLAN],
  [/is already linked as a sub-account/i, "이미 부계정으로 연결된 계정입니다."],
  [
    /is already a sub-account/i,
    "본계정으로 고른 계정이 다른 계정의 부계정으로 연결되어 있어 부계정을 추가할 수 없습니다.",
  ],
];

/** account-in-competition은 문구 끝에 대회 이름이 붙어 오므로 살려서 보여 준다. */
export const linkErrorMessage = (error: unknown): string => {
  const { errorType, message } = toApiError(error);
  if (errorType === "account-in-competition") {
    const names = message.split("cancel it first:")[1]?.trim();
    return names
      ? `진행 중인 대회에 신청·편성이 남아 있어 연결할 수 없습니다 (${names}). 해당 대회의 신청을 먼저 취소해주세요.`
      : "진행 중인 대회에 신청·편성이 남아 있어 연결할 수 없습니다. 해당 대회의 신청을 먼저 취소해주세요.";
  }
  return (
    LINK_MESSAGES.find(([pattern]) => pattern.test(message))?.[1] ??
    "부계정 연결에 실패했습니다. 잠시 후 다시 시도해주세요."
  );
};

export const REMOVE_ERROR_MESSAGE = "부계정 연결 해제에 실패했습니다. 잠시 후 다시 시도해주세요.";
