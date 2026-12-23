import { RecruitMoveError } from "@/hooks/recruit/useRecruitActions";
import { ApiError } from "@/services/apiError";
import { recruitErrorMessage } from "./recruitErrors";

it("서버가 준 오류 종류를 상태 코드보다 먼저 본다", () => {
  expect(recruitErrorMessage(new ApiError(403, "guild-member-required", ""))).toBe(
    "이 클랜의 멤버만 이용할 수 있어요."
  );
  expect(recruitErrorMessage(new ApiError(403, null, ""))).toBe("권한이 없어요.");
});

it("연결 문제와 알 수 없는 오류를 구분한다", () => {
  expect(recruitErrorMessage(new ApiError(0, null, ""))).toContain("연결이 원활하지 않아요");
  expect(recruitErrorMessage(new ApiError(500, "unknown-type", ""))).toContain("문제가 생겼어요");
});

it("옮기다 실패하면 기존 신청이 취소됐다는 것과 실패한 이유를 함께 알린다", () => {
  const error = new RecruitMoveError(new ApiError(409, "recruit-full", ""));
  expect(recruitErrorMessage(error)).toBe(
    "겹치는 신청은 취소됐지만 새로 신청하지 못했어요. 자리가 다 찼어요."
  );
});
