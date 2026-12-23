import { waitFor } from "@testing-library/react";
import { ApiError } from "@/services/apiError";
import { getMe } from "@/services/auth";
import { createQueryClient } from "./sessionExpiry";

jest.mock("@/services/auth");
const getMeMock = jest.mocked(getMe);

const me = { user: { id: "1", username: "u", global_name: "가람", avatar: "" } };
const unauthorized = new ApiError(401, null, "");
const onExpired = jest.fn();

const setup = (loggedIn: boolean) => {
  const client = createQueryClient({ queries: { retry: false } }, onExpired);
  if (loggedIn) client.setQueryData(["me"], me);
  client.setQueryData(["guilds"], [{ id: "1" }]);
  client.setQueryData(["guild", "1"], {});
  client.setQueryData(["posts"], []);
  const fail = (key: string, error: Error = unauthorized) =>
    client
      .fetchQuery({ queryKey: [key], queryFn: () => Promise.reject(error) })
      .catch(() => undefined);
  return { client, fail };
};

it("401을 받고 다시 확인해도 401이면 로그아웃 상태로 바꾸고 한 번만 알린다", async () => {
  getMeMock.mockRejectedValue(unauthorized);
  const { client, fail } = setup(true);

  await Promise.all([fail("a"), fail("b"), fail("c")]);
  await waitFor(() => expect(onExpired).toHaveBeenCalled());

  expect(getMeMock).toHaveBeenCalledTimes(1);
  expect(onExpired).toHaveBeenCalledTimes(1);
  expect(client.getQueryData(["me"])).toBeNull();
  expect(client.getQueryData(["guilds"])).toEqual([]);
  expect(client.getQueryData(["guild", "1"])).toBeUndefined();
  expect(client.getQueryData(["posts"])).toEqual([]);
});

it("401이어도 세션이 살아 있으면 로그인 상태를 유지한다", async () => {
  getMeMock.mockResolvedValue(me);
  const { client, fail } = setup(true);

  await fail("a");
  await waitFor(() => expect(client.isFetching()).toBe(0));

  expect(getMeMock).toHaveBeenCalledTimes(1);
  expect(onExpired).not.toHaveBeenCalled();
  expect(client.getQueryData(["me"])).toEqual(me);
});

it("쓰기 요청이 401이어도 세션을 확인한다", async () => {
  getMeMock.mockRejectedValue(unauthorized);
  const { client } = setup(true);

  await client
    .getMutationCache()
    .build(client, { mutationFn: () => Promise.reject(unauthorized) })
    .execute(undefined)
    .catch(() => undefined);

  await waitFor(() => expect(onExpired).toHaveBeenCalledTimes(1));
});

it("비로그인 방문자의 401과 다른 오류로는 세션을 확인하지 않는다", async () => {
  await setup(false).fail("a");
  await setup(true).fail("a", new ApiError(403, null, ""));

  expect(getMeMock).not.toHaveBeenCalled();
  expect(onExpired).not.toHaveBeenCalled();
});
