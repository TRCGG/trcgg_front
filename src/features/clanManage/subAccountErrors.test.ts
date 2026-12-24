import { linkErrorMessage } from "@/features/clanManage/subAccountErrors";
import { ApiError } from "@/services/apiError";

const errorOf = (message: string, errorType = "business-error") =>
  new ApiError(400, errorType, message);

describe("linkErrorMessage", () => {
  it.each([
    ["Primary or Secondary Riot Account not found in DB.", "소환사를 찾을 수 없습니다"],
    ["Cannot link the same account.", "본계정과 같은 계정"],
    ["Hide on bush account is not registered in this guild.", "등록되지 않은 계정"],
    ["홍길동 is not registered in this guild.", "등록되지 않은 계정"],
    ["홍길동 is already linked as a sub-account.", "이미 부계정으로 연결된"],
    ["홍길동 is already a sub-account. (Cannot nest accounts)", "다른 계정의 부계정"],
  ])("%s", (message, expected) => {
    expect(linkErrorMessage(errorOf(message))).toContain(expected);
  });

  it("진행 중인 대회가 있으면 대회 이름을 함께 보여 준다", () => {
    const message =
      "account has an active competition application or roster entry; cancel it first: 윈터 오픈";
    expect(linkErrorMessage(errorOf(message, "account-in-competition"))).toContain("(윈터 오픈)");
  });

  it("모르는 문구는 그대로 내보내지 않는다", () => {
    expect(linkErrorMessage(errorOf("Unexpected failure"))).toBe(
      "부계정 연결에 실패했습니다. 잠시 후 다시 시도해주세요."
    );
  });
});
