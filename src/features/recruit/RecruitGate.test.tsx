import { render, screen } from "@testing-library/react";
import usePageHeader from "@/hooks/common/usePageHeader";
import RecruitGate from "./RecruitGate";

jest.mock("@/hooks/common/usePageHeader");

const MEMBER = {
  isLoggedIn: true,
  isAuthPending: false,
  isLoadingGuilds: false,
  hasOwnGuild: true,
  isMember: true,
};

const renderGate = (state: Partial<typeof MEMBER>) => {
  jest
    .mocked(usePageHeader)
    .mockReturnValue({ ...MEMBER, ...state } as ReturnType<typeof usePageHeader>);
  render(<RecruitGate>모집 내용</RecruitGate>);
};

it("클랜 멤버에게만 내용을 보여 준다", () => {
  renderGate({});
  expect(screen.getByText("모집 내용")).toBeInTheDocument();
});

it.each([
  [{ isLoggedIn: false }, "로그인 후 이용해 주세요"],
  [{ hasOwnGuild: false, isMember: false }, "소속된 클랜이 없습니다"],
  [{ isMember: false }, "소속된 클랜에서만 이용할 수 있습니다"],
])("%o이면 '%s'라고 알린다", (state, message) => {
  renderGate(state);
  expect(screen.getByText(message)).toBeInTheDocument();
  expect(screen.queryByText("모집 내용")).not.toBeInTheDocument();
});

it.each([
  { isAuthPending: true, isLoggedIn: false },
  { isLoadingGuilds: true, isMember: false },
])("%o이면 안내하지 않고 기다린다", (state) => {
  renderGate(state);
  expect(screen.getByLabelText("불러오는 중")).toBeInTheDocument();
});
