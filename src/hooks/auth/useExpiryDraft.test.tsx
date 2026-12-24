import { renderHook, waitFor } from "@testing-library/react";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import { ApiError } from "@/services/apiError";
import { getMe } from "@/services/auth";
import { createQueryClient } from "./sessionExpiry";
import useExpiryDraft from "./useExpiryDraft";

jest.mock("@/hooks/auth/useGuildManagement");
jest.mock("@/services/auth");

const login = (userId?: string) =>
  jest
    .mocked(useGuildManagement)
    .mockReturnValue({ userId } as ReturnType<typeof useGuildManagement>);

const openForm = ({ title = "", isDirty = false, isReady = true } = {}) => {
  const onRestore = jest.fn();
  const view = renderHook(
    (props: { isReady: boolean }) =>
      useExpiryDraft({ name: "post:new", values: { title }, isDirty, onRestore, ...props }),
    { initialProps: { isReady } }
  );
  return { ...view, onRestore };
};

const expire = async () => {
  const unauthorized = new ApiError(401, null, "");
  jest.mocked(getMe).mockRejectedValue(unauthorized);
  const onExpired = jest.fn();
  const client = createQueryClient({ queries: { retry: false } }, onExpired);
  client.setQueryData(["me"], { user: { id: "1", username: "u" } });
  await client
    .fetchQuery({ queryKey: ["a"], queryFn: () => Promise.reject(unauthorized) })
    .catch(() => undefined);
  await waitFor(() => expect(onExpired).toHaveBeenCalled());
  return onExpired;
};

beforeEach(() => {
  sessionStorage.clear();
  login("1");
});

it("작성 중 로그인이 만료되면 남겨 두고, 다시 들어오면 한 번만 되살린다", async () => {
  const writing = openForm({ title: "공지", isDirty: true });
  expect(await expire()).toHaveBeenCalledWith(true);
  writing.unmount();

  const returned = openForm();
  expect(returned.onRestore).toHaveBeenCalledWith({ title: "공지" });
  returned.unmount();
  expect(openForm().onRestore).not.toHaveBeenCalled();
});

it("쓴 내용이 없으면 남기지 않는다", async () => {
  openForm();
  expect(await expire()).toHaveBeenCalledWith(false);
  expect(sessionStorage).toHaveLength(0);
});

it("다른 사람이 로그인하면 되살리지 않는다", async () => {
  const writing = openForm({ title: "공지", isDirty: true });
  await expire();
  writing.unmount();

  login("2");
  expect(openForm().onRestore).not.toHaveBeenCalled();
});

it("서버 값으로 폼을 채울 때까지 기다렸다가 되살린다", async () => {
  const writing = openForm({ title: "공지", isDirty: true });
  await expire();
  writing.unmount();

  const returned = openForm({ isReady: false });
  expect(returned.onRestore).not.toHaveBeenCalled();
  returned.rerender({ isReady: true });
  expect(returned.onRestore).toHaveBeenCalledTimes(1);
});
