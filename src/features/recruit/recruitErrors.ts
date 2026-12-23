import { toApiError } from "@/services/apiError";
import { RecruitMoveError } from "@/hooks/recruit/useRecruitActions";

export const recruitErrorMessage = (error: unknown): string => {
  if (error instanceof RecruitMoveError) {
    return `겹치는 신청은 취소됐지만 새로 신청하지 못했어요. ${recruitErrorMessage(error.applyError)}`;
  }
  const { errorType, status, isNetworkError } = toApiError(error);
  switch (errorType) {
    case "recruit-closed":
      return "이미 종료된 모집이에요.";
    case "recruit-not-found":
      return "삭제됐거나 없는 모집이에요.";
    case "recruit-forbidden":
      return "주최자와 운영진만 할 수 있어요.";
    case "guild-member-required":
      return "이 클랜의 멤버만 이용할 수 있어요.";
    case "riot-link-required":
      return "라이엇 계정을 연동해야 신청할 수 있어요.";
    case "recruit-tier-not-eligible":
      return "티어 조건에 맞지 않아요.";
    case "entry-duplicate":
      return "이미 신청한 모집이에요.";
    case "entry-not-found":
      return "이미 취소된 신청이에요.";
    case "recruit-time-conflict":
      return "이미 신청한 모집과 시간이 겹쳐요.";
    case "recruit-lane-full":
      return "그 라인은 자리가 다 찼어요.";
    case "recruit-full":
      return "자리가 다 찼어요.";
    case "recruit-field-locked":
      return "신청자가 있으면 유형·포지션·인원·티어 조건은 바꿀 수 없어요.";
    case "recruit-invalid-input":
      return "입력한 내용을 다시 확인해 주세요. 고른 시간이 이미 지났을 수 있어요.";
    case "recruit-schedule-not-found":
      return "삭제됐거나 없는 정기 내전이에요.";
    default:
      break;
  }
  if (isNetworkError) return "연결이 원활하지 않아요. 잠시 후 다시 시도해 주세요.";
  if (status === 403) return "권한이 없어요.";
  return "문제가 생겼어요. 잠시 후 다시 시도해 주세요.";
};
