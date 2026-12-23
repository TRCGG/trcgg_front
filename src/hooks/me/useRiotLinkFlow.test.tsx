import { act, renderHook, waitFor } from "@testing-library/react";
import type { MyProfile, RiotLinkChallenge, RiotLinkView } from "@/data/types/me";
import { ApiError } from "@/services/apiError";
import { createRiotLinkChallenge, getMyProfile, lookupRiotAccount } from "@/services/me";
import { queryWrapper } from "@/testUtils/queryWrapper";
import useRiotLinkFlow from "./useRiotLinkFlow";

jest.mock("@/services/me");
const lookup = jest.mocked(lookupRiotAccount);
const startChallenge = jest.mocked(createRiotLinkChallenge);
const getProfile = jest.mocked(getMyProfile);

const ACCOUNT = { riotName: "구름", riotTag: "KR1", profileIconId: 1, summonerLevel: 30 };
const CHALLENGE: RiotLinkChallenge = {
  riotName: "구름",
  riotTag: "KR1",
  iconId: 7,
  iconName: "아이콘",
  expiresDate: "2026-12-16T12:00:00.000Z",
};
const linkOf = (verifiedDate: string): RiotLinkView => ({
  riotName: "구름",
  riotTag: "KR1",
  mainPosition: "TOP",
  subPositions: [],
  verifiedDate,
  profileIconId: 1,
  playerCode: null,
});
const profileOf = (riotLink: RiotLinkView | null): MyProfile => ({
  joinDate: null,
  riotLink,
  subAccounts: [],
  pendingRiotLink: null,
});

const setup = (current: RiotLinkView | null = null, pending: RiotLinkChallenge | null = null) =>
  renderHook(() => useRiotLinkFlow(current, pending), { wrapper: queryWrapper() }).result;
type Result = ReturnType<typeof setup>;

const waitForStep = (result: Result, kind: string) =>
  waitFor(() => expect(result.current.step.kind).toBe(kind));

const find = (result: Result, name: string, tag = "") => {
  act(() => {
    result.current.editName(name);
    result.current.editTag(tag);
  });
  act(() => result.current.find());
};

const challengeFrom = (result: Result) => {
  act(() => result.current.toPosition(ACCOUNT));
  act(() => result.current.pickMain("TOP"));
  act(() => result.current.startChallenge(ACCOUNT));
};

beforeEach(() => getProfile.mockResolvedValue(profileOf(null)));

describe("계정 찾기", () => {
  it.each([
    ["구름", "", "KR1"],
    ["구름", "#KR2", "KR2"],
    ["구름#", "KR2", "KR2"],
    ["구름#KR3", "", "KR3"],
  ])("이름 칸 %p, 태그 칸 %p이면 구름#%s로 찾는다", async (name, tag, riotTag) => {
    lookup.mockResolvedValue(ACCOUNT);
    const result = setup();
    find(result, name, tag);
    await waitForStep(result, "confirm");
    expect(lookup.mock.calls[0][0]).toEqual({ riotName: "구름", riotTag });
  });

  it("없는 계정은 입력 칸에, 다른 실패는 따로 알리고 고치면 지운다", async () => {
    lookup.mockRejectedValueOnce(new ApiError(404, null, ""));
    const result = setup();
    find(result, "없음");
    await waitFor(() =>
      expect(result.current.step).toMatchObject({
        fieldError: expect.stringContaining("찾지 못했어요"),
        error: null,
      })
    );
    act(() => result.current.editName("구름"));
    expect(result.current.step).toMatchObject({ fieldError: null });

    lookup.mockRejectedValueOnce(new ApiError(503, null, ""));
    act(() => result.current.find());
    await waitFor(() =>
      expect(result.current.step).toMatchObject({
        fieldError: null,
        error: expect.stringContaining("라이엇 서버"),
      })
    );
  });
});

describe("인증 시작", () => {
  it("주포지션을 고르기 전에는 시작하지 않는다", () => {
    const result = setup();
    act(() => result.current.toPosition(ACCOUNT));
    act(() => result.current.startChallenge(ACCOUNT));
    expect(startChallenge).not.toHaveBeenCalled();
  });

  it("고른 포지션으로 인증을 시작한다", async () => {
    startChallenge.mockResolvedValue(CHALLENGE);
    const result = setup();
    challengeFrom(result);
    await waitForStep(result, "verify");
    expect(startChallenge.mock.calls[0][0]).toEqual({
      riotName: "구름",
      riotTag: "KR1",
      mainPosition: "TOP",
      subPositions: [],
    });
  });

  it.each([
    [new ApiError(409, null, "riot account already linked"), "alreadyLinked"],
    [new ApiError(409, null, "challenge in progress"), "position"],
    [new ApiError(404, null, ""), "find"],
  ])("%o이면 %s 화면으로 간다", async (error, kind) => {
    startChallenge.mockRejectedValue(error);
    const result = setup();
    challengeFrom(result);
    await waitFor(() => expect(result.current.isStarting).toBe(false));
    await waitForStep(result, kind);
  });
});

describe("인증 확인", () => {
  it("진행 중인 인증이 있으면 그 화면부터 이어 간다", () => {
    expect(setup(null, CHALLENGE).current.step).toMatchObject({
      kind: "verify",
      challenge: CHALLENGE,
    });
  });

  it("서버가 연동을 마치면 완료 화면으로 간다", async () => {
    getProfile.mockResolvedValue(profileOf(linkOf("2026-12-16T11:00:00.000Z")));
    await waitForStep(setup(null, CHALLENGE), "done");
  });

  it("같은 계정을 다시 인증할 때는 예전 연동을 완료로 보지 않는다", async () => {
    const before = linkOf("2026-01-01T00:00:00.000Z");
    getProfile.mockResolvedValue(profileOf(before));
    const result = setup(before, CHALLENGE);
    await act(async () => result.current.expire());
    await waitForStep(result, "expired");
  });

  it("만료됐을 때 이미 연동이 끝났으면 완료로, 확인에 실패하면 만료로 간다", async () => {
    const linked = setup(null, CHALLENGE);
    await waitFor(() => expect(getProfile).toHaveBeenCalled());
    getProfile.mockResolvedValue(profileOf(linkOf("2026-12-16T11:59:00.000Z")));
    act(() => linked.current.expire());
    await waitForStep(linked, "done");

    getProfile.mockRejectedValue(new ApiError(500, null, ""));
    const failed = setup(null, CHALLENGE);
    act(() => failed.current.expire());
    await waitForStep(failed, "expired");
  });
});
