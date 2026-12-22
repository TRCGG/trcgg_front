import { toApiError } from "@/services/apiError";

/**
 * 대회 API 에러를 화면 문구로 바꾼다.
 * 생성·수정은 409가 두 종류(진행중 중복 / 이름 중복)라 상태 코드만으로 구분되지 않아
 * Problem Details의 type을 먼저 본다.
 */
/** "... (main: 닉네임#태그)" 꼴에서 본계정 표기만 뽑는다. */
const parseMainAccount = (detail: string | null): string | null => {
  const matched = detail?.match(/main:\s*([^)]+)\)/);
  return matched ? matched[1].trim() : null;
};

// 서버 문구는 영어로 오는 것이 많아 한글일 때만 그대로 보여 준다.
const koreanOr = (message: string | null, fallback: string) =>
  message && /[가-힣]/.test(message) ? message : fallback;

export const competitionErrorMessage = (error: unknown): string => {
  const res = toApiError(error);

  switch (res.errorType) {
    case "sub-account-not-allowed": {
      // 백엔드가 연결된 본계정을 메시지에 담아 준다 — 어느 계정으로 다시 신청할지 알려준다.
      const main = parseMainAccount(res.message);
      return main
        ? `부계정으로는 신청할 수 없습니다. 본계정(${main})으로 연동을 바꾼 뒤 신청해주세요.`
        : "부계정으로는 신청할 수 없습니다. 본계정으로 연동을 바꾼 뒤 신청해주세요.";
    }
    case "riot-link-required":
      return "라이엇 계정을 연동해야 신청할 수 있습니다.";
    case "riot-link-no-record":
      return "이 계정은 아직 내전 기록이 없어 신청할 수 없어요. 내전 리플이 한 번 올라오면 신청할 수 있어요.";
    case "riot-link-mismatch":
      return "연동한 본인 계정으로만 신청할 수 있습니다. 새로고침 후 다시 시도해주세요.";
    case "main-account-not-found":
      return "연결된 본계정이 더 이상 존재하지 않습니다. 운영진에게 문의해주세요.";
    case "competition-in-progress-exists":
      return "이미 진행중인 대회가 있습니다. 그 대회를 종료한 뒤 다시 시도해주세요.";
    case "competition-name-exists":
      return "같은 이름의 대회가 이미 있습니다. 다른 이름을 사용해주세요.";
    case "competition-closed":
      return "종료된 대회입니다.";
    case "competition-not-recruiting":
      return "모집 중인 대회만 신청을 받습니다.";
    case "application-duplicate":
      return "이미 이 대회에 신청한 계정입니다.";
    case "champion-not-found":
      return "등록되지 않은 챔피언이 있습니다. 목록에서 다시 골라주세요.";
    case "champion-duplicate":
      return "같은 챔피언을 두 번 고를 수 없습니다.";
    case "sub-position-invalid":
      return "부 포지션이 올바르지 않습니다. 주 포지션과 겹칠 수 없고 '전체'는 단독으로만 고를 수 있습니다.";
    case "match-team-required":
      return "한쪽 진영에는 팀이 있어야 합니다. 양쪽을 모두 비울 수는 없습니다.";
    case "match-team-duplicate":
      return "같은 팀을 양쪽 진영에 둘 수 없습니다.";
    case "team-not-in-competition":
      return "이 대회에 속한 팀이 아닙니다.";
    case "match-not-found":
      return "이 대회에서 해당 경기를 찾을 수 없습니다.";
    case "team-limit-exceeded":
      return "한 대회에 팀은 20개까지 만들 수 있습니다.";
    case "team-name-exists":
      return "같은 이름의 팀이 있습니다. 팀명을 다르게 지어주세요.";
    case "team-duplicate":
      return "같은 팀이 두 번 들어갔습니다. 새로고침 후 다시 시도해주세요.";
    case "team-not-found":
      return "삭제된 팀이 포함돼 있습니다. 새로고침 후 다시 시도해주세요.";
    case "team-has-matches":
      return "경기가 귀속된 팀은 삭제할 수 없습니다. 경기 결과 탭에서 해당 경기의 팀 배정을 먼저 해제해주세요.";
    default:
      break;
  }

  if (res.status === 403) return "운영진만 할 수 있는 작업입니다.";
  if (res.status === 404) return "대회를 찾을 수 없습니다.";
  if (res.status === 400) return koreanOr(res.message, "요청이 올바르지 않습니다.");
  if (res.status === 409)
    return koreanOr(
      res.message,
      "지금은 처리할 수 없는 요청입니다. 새로고침 후 다시 시도해주세요."
    );
  return "요청에 실패했습니다. 잠시 후 다시 시도해주세요.";
};
