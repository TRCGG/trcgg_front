import { act, renderHook, waitFor } from "@testing-library/react";
import { onlineManager } from "@tanstack/react-query";
import { ApiError } from "@/services/apiError";
import { applyRecruit, cancelRecruitEntry } from "@/services/recruit";
import { createTestQueryClient, queryWrapper } from "@/testUtils/queryWrapper";
import { makeDetail } from "@/testUtils/recruit";
import { recruitKeys } from "./recruitKeys";
import useRecruitActions, { RecruitMoveError } from "./useRecruitActions";

jest.mock("@/services/recruit");
const applyMock = jest.mocked(applyRecruit);
const cancelMock = jest.mocked(cancelRecruitEntry);

const GUILD = "guild";
const TARGET = 1;
const full = new ApiError(409, "recruit-full", "");

const setup = () => {
  const client = createTestQueryClient();
  const { result } = renderHook(() => useRecruitActions(GUILD, TARGET), {
    wrapper: queryWrapper(client),
  });
  return { client, result };
};

const moveFrom = async (result: ReturnType<typeof setup>["result"], fromIds: number[]) => {
  act(() => result.current.move.mutate({ fromIds, lane: "TOP" }));
  await waitFor(() => expect(result.current.move.isPending).toBe(false));
};

it("신청하면 받은 상세를 화면에 바로 쓰고 목록을 다시 받게 한다", async () => {
  const detail = makeDetail({ id: TARGET, title: "신청 뒤" });
  applyMock.mockResolvedValue(detail);
  const { client, result } = setup();
  client.setQueryData(recruitKeys.list(GUILD, "open"), []);

  await act(() => result.current.apply.mutateAsync("TOP"));

  expect(applyMock).toHaveBeenCalledWith(GUILD, TARGET, "TOP");
  expect(client.getQueryData(recruitKeys.detail(GUILD, TARGET))).toEqual(detail);
  expect(client.getQueryState(recruitKeys.list(GUILD, "open"))?.isInvalidated).toBe(true);
});

it("신청에 실패하면 상세를 다시 받게 한다", async () => {
  applyMock.mockRejectedValue(full);
  const { client, result } = setup();
  client.setQueryData(recruitKeys.detail(GUILD, TARGET), makeDetail());

  act(() => result.current.apply.mutate(null));
  await waitFor(() => expect(result.current.apply.error).toBe(full));

  expect(client.getQueryState(recruitKeys.detail(GUILD, TARGET))?.isInvalidated).toBe(true);
});

describe("겹치는 모집에서 옮기기", () => {
  it("겹치는 신청을 모두 취소한 뒤에 신청한다", async () => {
    const order: string[] = [];
    cancelMock.mockImplementation(async (_guild, id) => {
      order.push(`취소 ${id}`);
      return makeDetail({ id });
    });
    applyMock.mockImplementation(async () => {
      order.push("신청");
      return makeDetail();
    });
    const { result } = setup();

    await moveFrom(result, [2, 3]);

    expect(result.current.move.isSuccess).toBe(true);
    expect(order).toEqual(["취소 2", "취소 3", "신청"]);
  });

  it("취소한 뒤 신청이 실패하면 자리를 잃었다는 오류로 바꾼다", async () => {
    cancelMock.mockResolvedValue(makeDetail());
    applyMock.mockRejectedValue(full);
    const { result } = setup();

    await moveFrom(result, [2]);

    expect(result.current.move.error).toBeInstanceOf(RecruitMoveError);
    expect(result.current.move.error).toMatchObject({ applyError: full });
  });

  it("첫 취소부터 실패하면 원래 오류를 그대로 주고 신청하지 않는다", async () => {
    cancelMock.mockRejectedValue(full);
    const { result } = setup();

    await moveFrom(result, [2, 3]);

    expect(result.current.move.error).toBe(full);
    expect(cancelMock).toHaveBeenCalledTimes(1);
    expect(applyMock).not.toHaveBeenCalled();
  });
});

describe("오프라인", () => {
  beforeEach(() => onlineManager.setOnline(false));
  afterEach(() => onlineManager.setOnline(true));

  it("요청을 미뤄 두지 않고 바로 실패시킨다", async () => {
    applyMock.mockRejectedValue(new ApiError(0, null, ""));
    const { result } = setup();

    act(() => result.current.apply.mutate(null));

    await waitFor(() => expect(result.current.apply.isError).toBe(true));
    expect(result.current.apply.isPaused).toBe(false);
  });
});
