import { fireEvent, render, screen } from "@testing-library/react";
import useLeaveWarning, { confirmLeave } from "./useLeaveWarning";

const onNavigate = jest.fn((e: React.MouseEvent) => e.preventDefault());

const Form = ({ isDirty }: { isDirty: boolean }) => {
  useLeaveWarning(isDirty);
  return (
    <>
      <a href="/list" onClick={onNavigate}>
        목록
      </a>
      <a href="/form?tab=2" onClick={onNavigate}>
        탭
      </a>
    </>
  );
};

const answer = (isLeaving: boolean) =>
  jest.spyOn(window, "confirm").mockImplementation(() => isLeaving);
const isUnloadBlocked = () => !fireEvent(window, new Event("beforeunload", { cancelable: true }));

beforeEach(() => {
  jest.restoreAllMocks();
  onNavigate.mockClear();
  window.history.replaceState({ page: "form" }, "", "/form");
});

it("바뀐 내용이 없으면 묻지 않는다", () => {
  const confirm = answer(false);
  render(<Form isDirty={false} />);

  fireEvent.click(screen.getByText("목록"));
  expect(onNavigate).toHaveBeenCalledTimes(1);
  expect(confirmLeave()).toBe(true);
  expect(isUnloadBlocked()).toBe(false);
  expect(confirm).not.toHaveBeenCalled();
});

it.each([
  [false, 0],
  [true, 1],
])("링크를 눌렀을 때 답이 %s이면 이동이 %i번 일어난다", (isLeaving, count) => {
  answer(isLeaving);
  render(<Form isDirty />);

  fireEvent.click(screen.getByText("목록"));
  expect(onNavigate).toHaveBeenCalledTimes(count);
});

it("같은 화면 안의 이동과 새 탭 열기는 묻지 않는다", () => {
  const confirm = answer(false);
  render(<Form isDirty />);

  fireEvent.click(screen.getByText("탭"));
  fireEvent.click(screen.getByText("목록"), { metaKey: true });
  expect(onNavigate).toHaveBeenCalledTimes(2);
  expect(confirm).not.toHaveBeenCalled();
});

it("뒤로 가기를 거절하면 원래 주소로 돌리고 다른 처리에 알리지 않는다", () => {
  answer(false);
  const onPopState = jest.fn();
  window.addEventListener("popstate", onPopState);
  render(<Form isDirty />);

  window.history.replaceState({ page: "list" }, "", "/list");
  fireEvent(window, new PopStateEvent("popstate"));

  expect(onPopState).not.toHaveBeenCalled();
  expect(window.location.pathname).toBe("/form");
  expect(window.history.state).toEqual({ page: "form" });
  window.removeEventListener("popstate", onPopState);
});

it("새로고침을 막고, 저장한 뒤에는 풀어 준다", () => {
  const { rerender } = render(<Form isDirty />);
  expect(isUnloadBlocked()).toBe(true);
  rerender(<Form isDirty={false} />);
  expect(isUnloadBlocked()).toBe(false);
});
