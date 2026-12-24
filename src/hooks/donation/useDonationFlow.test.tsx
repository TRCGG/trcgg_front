import { act, renderHook, waitFor } from "@testing-library/react";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import useDemo from "@/hooks/demo/useDemo";
import { ApiError } from "@/services/apiError";
import { createDonation } from "@/services/donation";
import { queryWrapper } from "@/testUtils/queryWrapper";
import { startDiscordLoginFrom } from "@/utils/discordLogin";
import useDonationFlow from "./useDonationFlow";

jest.mock("@/hooks/auth/useGuildManagement");
jest.mock("@/hooks/demo/useDemo");
jest.mock("@/services/donation");
jest.mock("@/utils/discordLogin");

const donate = jest.mocked(createDonation);

const mockAuth = (isLoggedIn: boolean, isAuthPending = false, userId = "1") =>
  jest.mocked(useGuildManagement).mockReturnValue({
    isLoggedIn,
    isAuthPending,
    userId: isLoggedIn ? userId : undefined,
  } as ReturnType<typeof useGuildManagement>);
const mockDemo = (isDemo: boolean) =>
  jest.mocked(useDemo).mockReturnValue({ isDemo, enterDemo: jest.fn(), exitDemo: jest.fn() });

const setup = () => renderHook(() => useDonationFlow(), { wrapper: queryWrapper() });
type Result = ReturnType<typeof setup>["result"];

const fill = (result: Result) =>
  act(() => {
    result.current.changeDisplayName("가람");
    result.current.changeDepositorName(" 홍길동 ");
  });

const toPay = (result: Result) => {
  fill(result);
  act(() => result.current.goToPay());
};

beforeEach(() => {
  sessionStorage.clear();
  mockAuth(true);
  mockDemo(false);
});

describe("입력 검증", () => {
  it("송금으로 넘어가려 할 때부터 오류를 보여 준다", () => {
    const { result } = setup();
    expect(result.current.errors).toEqual({});
    act(() => result.current.goToPay());
    expect(Object.keys(result.current.errors)).toEqual(["displayName", "depositorName"]);
    expect(result.current.step).toBe("form");
  });

  it("익명이면 공개 이름이 없어도 된다", () => {
    const { result } = setup();
    act(() => {
      result.current.changeAnonymous(true);
      result.current.changeDepositorName("홍길동");
    });
    act(() => result.current.goToPay());
    expect(result.current.step).toBe("pay");
  });

  it("직접 입력한 금액은 숫자만 읽고 범위를 확인한다", () => {
    const { result } = setup();
    fill(result);
    act(() => result.current.changeCustomAmount("1,234원"));
    expect(result.current.values.amount).toBe(1234);
    act(() => result.current.changeCustomAmount("999"));
    act(() => result.current.goToPay());
    expect(result.current.errors.amount).toContain("1,000원 이상");
    act(() => result.current.changeCustomAmount("10000001"));
    expect(result.current.errors.amount).toBeDefined();
  });

  it.each(["-5000", "1.5", "5천"])("금액에 %s을 적으면 숫자만 남기지 않고 안내한다", (input) => {
    const { result } = setup();
    act(() => result.current.pickCustom());
    act(() => result.current.changeCustomAmount(input));
    expect(result.current.values.amount).toBe(0);
    expect(result.current.values.amountText).toBe(input);
    expect(result.current.errors.amount).toContain("숫자로만");
    act(() => result.current.changeCustomAmount("5,000"));
    expect(result.current.values).toMatchObject({ amount: 5000, amountText: "" });
    expect(result.current.errors.amount).toBeUndefined();
  });
});

describe("송금 전 로그인 확인", () => {
  it.each([
    ["비로그인", false, false],
    ["데모", true, true],
  ])("%s이면 송금 화면 대신 로그인을 안내한다", (_name, isLoggedIn, isDemo) => {
    mockAuth(isLoggedIn);
    mockDemo(isDemo);
    const { result } = setup();
    toPay(result);
    expect(result.current).toMatchObject({ step: "form", isLoginOpen: true });
  });

  it("로그인 확인이 실패했으면 로그인하라고 하지 않는다", () => {
    jest.mocked(useGuildManagement).mockReturnValue({
      isLoggedIn: false,
      isAuthPending: false,
      isAuthError: true,
    } as ReturnType<typeof useGuildManagement>);
    const { result } = setup();
    toPay(result);
    expect(result.current).toMatchObject({ step: "form", isLoginOpen: false });
    expect(result.current.submitError).toContain("확인하지 못했습니다");
  });

  it("로그인 여부를 아직 모르면 기다렸다가 넘어간다", () => {
    mockAuth(false, true);
    const { result, rerender } = setup();
    toPay(result);
    expect(result.current).toMatchObject({ step: "form", isLoginOpen: false });
    mockAuth(true);
    rerender();
    expect(result.current.step).toBe("pay");
  });
});

describe("접수", () => {
  it("공백을 빼고 보내고, 성공하면 완료 화면으로 간다", async () => {
    donate.mockResolvedValue({ id: 1, amount: 5000, status: "pending", createDate: "" });
    const { result } = setup();
    toPay(result);
    act(() => result.current.submit());
    await waitFor(() => expect(result.current.step).toBe("done"));
    expect(donate).toHaveBeenCalledWith({
      amount: 5000,
      message: null,
      depositorName: "홍길동",
      displayName: "가람",
      isAnonymous: false,
    });
  });

  it.each([
    [429, "3건"],
    [400, "다시 확인"],
    [500, "실패했습니다"],
  ])("%i이면 송금 화면에 남아 이유를 알린다", async (status, text) => {
    donate.mockRejectedValue(new ApiError(status, null, ""));
    const { result } = setup();
    toPay(result);
    act(() => result.current.submit());
    await waitFor(() => expect(result.current.submitError).toContain(text));
    expect(result.current.step).toBe("pay");
  });

  it("세션이 끊겼으면 로그인하고 돌아와 송금 화면과 입력값을 이어 간다", async () => {
    donate.mockRejectedValue(new ApiError(401, null, ""));
    const first = setup();
    toPay(first.result);
    act(() => first.result.current.submit());
    await waitFor(() => expect(first.result.current.isLoginOpen).toBe(true));
    act(() => first.result.current.login());
    expect(startDiscordLoginFrom).toHaveBeenCalledWith("/donation");
    first.unmount();

    const { result } = setup();
    expect(result.current.step).toBe("pay");
    expect(result.current.values.displayName).toBe("가람");
  });

  it("응답을 못 받으면 실패했다고 하지 않고 이미 접수됐을 수 있다고 알린다", async () => {
    donate.mockRejectedValue(new ApiError(0, null, ""));
    const { result } = setup();
    toPay(result);
    act(() => result.current.submit());
    await waitFor(() => expect(result.current.submitError).toContain("이미 접수됐을 수"));
    expect(result.current.submitError).not.toContain("실패했습니다");
  });
});

describe("새로고침", () => {
  it("송금 단계와 입력값을 이어 간다", () => {
    const first = setup();
    toPay(first.result);
    first.unmount();

    const { result } = setup();
    expect(result.current.step).toBe("pay");
    expect(result.current.values.depositorName).toBe(" 홍길동 ");
  });

  it("로그인을 확인하는 동안에는 송금 화면을 보여 주지 않는다", () => {
    const first = setup();
    toPay(first.result);
    first.unmount();

    mockAuth(false, true);
    const { result, rerender } = setup();
    expect(result.current.step).toBe("form");
    mockAuth(true);
    rerender();
    expect(result.current.step).toBe("pay");
  });

  it.each([
    ["비로그인", false, false],
    ["데모", true, true],
  ])("%s 상태로 돌아오면 송금 화면 대신 로그인을 안내한다", (_, isLoggedIn, isDemo) => {
    const first = setup();
    toPay(first.result);
    first.unmount();

    mockAuth(isLoggedIn);
    mockDemo(isDemo);
    const { result } = setup();
    expect(result.current).toMatchObject({ step: "form", isLoginOpen: true });
    expect(result.current.values.displayName).toBe("가람");
  });

  it("다른 사람이 로그인했으면 앞 사람이 쓴 값을 버린다", () => {
    const first = setup();
    toPay(first.result);
    mockAuth(false);
    first.rerender();
    first.unmount();

    mockAuth(false, true);
    const { result, rerender } = setup();
    mockAuth(true, false, "2");
    rerender();
    expect(result.current).toMatchObject({ step: "form", isLoginOpen: false });
    expect(result.current.values.displayName).toBe("");
    expect(sessionStorage.getItem("donation-draft")).toBeNull();
  });

  it("데모에서 쓴 값은 로그인하고 돌아와도 남는다", () => {
    mockAuth(true, false, "demo");
    mockDemo(true);
    const first = setup();
    toPay(first.result);
    expect(first.result.current.isLoginOpen).toBe(true);
    mockDemo(false);
    first.rerender();
    first.unmount();

    mockAuth(true);
    const { result } = setup();
    expect(result.current.values.displayName).toBe("가람");
  });

  it("로그인을 확인하는 동안 금액을 바꿔도 나머지 값과 송금 단계를 잃지 않는다", () => {
    const first = setup();
    toPay(first.result);
    first.unmount();

    mockAuth(false, true);
    const { result, rerender } = setup();
    expect(result.current.values.displayName).toBe("가람");
    act(() => result.current.pickPreset(10000));
    mockAuth(true);
    rerender();
    expect(result.current.step).toBe("pay");
    expect(result.current.values).toMatchObject({ amount: 10000, displayName: "가람" });
  });

  it.each([
    ["세션이 끊긴", false],
    ["로그인 확인에 실패한", true],
  ])("%s 채 돌아왔다가 다시 로그인하면 송금 단계로 이어 간다", (_, isAuthError) => {
    const first = setup();
    toPay(first.result);
    first.unmount();

    jest.mocked(useGuildManagement).mockReturnValue({
      isLoggedIn: false,
      isAuthPending: false,
      isAuthError,
    } as ReturnType<typeof useGuildManagement>);
    const second = setup();
    expect(second.result.current.step).toBe("form");
    second.unmount();

    mockAuth(true);
    const { result } = setup();
    expect(result.current.step).toBe("pay");
  });

  it("접수가 끝난 뒤에는 처음부터 시작한다", async () => {
    donate.mockResolvedValue({ id: 1, amount: 5000, status: "pending", createDate: "" });
    const first = setup();
    toPay(first.result);
    act(() => first.result.current.submit());
    await waitFor(() => expect(first.result.current.step).toBe("done"));
    first.unmount();

    const { result } = setup();
    expect(result.current.step).toBe("form");
    expect(result.current.values.displayName).toBe("");
  });
});
