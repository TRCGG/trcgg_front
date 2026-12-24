import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { GuildInfo } from "@/data/types/auth";
import type { GuildDetail } from "@/data/types/guildMember";
import { getGuilds, getMe, getPublicGuilds } from "@/services/auth";
import { ApiError } from "@/services/apiError";
import { getGuildById } from "@/services/guildMember";
import { queryWrapper } from "@/testUtils/queryWrapper";
import { GuildProvider } from "./GuildContext";
import useGuildManagement from "./useGuildManagement";

jest.mock("@/services/auth");
jest.mock("@/services/guildMember");

const guild = (id: string, role?: string): GuildInfo => ({
  id,
  name: `클랜${id}`,
  icon: "",
  banner: null,
  role,
});

const ME = { user: { id: "1", username: "u", global_name: "가람", avatar: "" } };

const setup = async ({
  mine = [],
  publicIds = [],
  loggedIn = true,
  allowAllUploads = false,
  failing,
}: {
  mine?: GuildInfo[];
  publicIds?: string[];
  loggedIn?: boolean;
  allowAllUploads?: boolean;
  failing?: typeof getMe | typeof getGuilds;
}) => {
  const unauthorized = new ApiError(401, null, "");
  if (loggedIn) {
    jest.mocked(getMe).mockResolvedValue(ME);
    jest.mocked(getGuilds).mockResolvedValue(mine);
  } else {
    jest.mocked(getMe).mockRejectedValue(unauthorized);
    jest.mocked(getGuilds).mockRejectedValue(unauthorized);
  }
  if (failing) jest.mocked(failing).mockRejectedValue(new ApiError(500, null, ""));
  jest
    .mocked(getPublicGuilds)
    .mockResolvedValue(publicIds.map((id) => ({ id, name: `공개${id}`, isPublic: true })));
  jest.mocked(getGuildById).mockResolvedValue({ allowAllUploads } as GuildDetail);

  const QueryWrapper = queryWrapper();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryWrapper>
      <GuildProvider>{children}</GuildProvider>
    </QueryWrapper>
  );
  const { result } = renderHook(
    () => {
      const client = useQueryClient();
      const management = useGuildManagement();
      return { ...management, guildDetail: client.getQueryData(["guild", management.guildId]) };
    },
    { wrapper }
  );
  await waitFor(() => {
    expect(result.current.isLoadingGuilds).toBe(false);
    expect(result.current.isAuthPending).toBe(false);
  });
  return result;
};

beforeEach(() => localStorage.clear());

it("저장된 클랜을 다시 고르고, 바꾸면 저장한다", async () => {
  localStorage.setItem("guildId", btoa("2"));
  const result = await setup({ mine: [guild("1"), guild("2")] });
  expect(result.current.guildId).toBe(btoa("2"));

  act(() => result.current.handleGuildChange(btoa("1")));

  expect(result.current.guildId).toBe(btoa("1"));
  expect(localStorage.getItem("guildId")).toBe(btoa("1"));
});

it("저장된 클랜이 목록에 없으면 첫 클랜을 쓰되 저장값은 남긴다", async () => {
  localStorage.setItem("guildId", btoa("9"));
  const result = await setup({ mine: [guild("1")] });
  expect(result.current.guildId).toBe(btoa("1"));
  expect(localStorage.getItem("guildId")).toBe(btoa("9"));
});

it("비로그인이면 공개 클랜만 보고 멤버로 치지 않는다", async () => {
  const result = await setup({ loggedIn: false, publicIds: ["5"] });
  expect(result.current).toMatchObject({
    isLoggedIn: false,
    guildId: btoa("5"),
    isMember: false,
    hasOwnGuild: false,
    memberGuildId: "",
    canUploadReplay: false,
    isSiteAdmin: false,
  });
  expect(getGuildById).not.toHaveBeenCalled();
});

it("공개 클랜이 내 클랜과 겹치면 내 역할을 남긴다", async () => {
  const result = await setup({ mine: [guild("1", "guildManager")], publicIds: ["1", "5"] });
  expect(result.current.guilds.map(({ name }) => name)).toEqual(["클랜1", "공개5"]);
  expect(result.current).toMatchObject({ currentRole: "guildManager", isMember: true });
});

it.each([
  ["userNormal", false, false],
  ["userNormal", true, true],
  ["userUploader", false, true],
])("%s, 전체 업로드 허용 %s이면 업로드 권한은 %s", async (role, allowAllUploads, expected) => {
  const result = await setup({ mine: [guild("1", role)], allowAllUploads });
  // 상세를 받기 전에도 권한이 false라, 받은 뒤의 값을 확인한다
  await waitFor(() => expect(result.current.guildDetail).toEqual({ allowAllUploads }));
  expect(result.current.canUploadReplay).toBe(expected);
});

it("고른 클랜이 아니어도 한 곳에서 관리자면 사이트 관리자다", async () => {
  const admin = await setup({ mine: [guild("1", "userNormal"), guild("2", "adminNormal")] });
  expect(admin.current.isSiteAdmin).toBe(true);
  const manager = await setup({ mine: [guild("1", "guildManager")] });
  expect(manager.current.isSiteAdmin).toBe(false);
});

describe("로그인 확인 실패", () => {
  const GMOK = [guild("1", "userNormal")];

  it("비로그인(401)은 실패로 보지 않는다", async () => {
    const result = await setup({ loggedIn: false });
    expect(result.current).toMatchObject({ isLoggedIn: false, isAuthError: false });
  });

  it.each([
    ["로그인 정보", getMe],
    ["클랜 목록", getGuilds],
  ])("%s 조회가 실패하면 알리고, 다시 확인하면 풀린다", async (_name, request) => {
    const failing = await setup({ mine: GMOK, failing: request });
    expect(failing.current.isAuthError).toBe(true);

    if (request === getMe) jest.mocked(getMe).mockResolvedValue(ME);
    else jest.mocked(getGuilds).mockResolvedValue(GMOK);
    act(() => failing.current.retryAuth());
    await waitFor(() =>
      expect(failing.current).toMatchObject({ isAuthError: false, isMember: true })
    );
  });
});
