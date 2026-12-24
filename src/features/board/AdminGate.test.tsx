import { render, screen } from "@testing-library/react";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import AdminGate from "./AdminGate";

jest.mock("@/hooks/auth/useGuildManagement");

it.each([
  [{ isSiteAdmin: true, isLoggedIn: true }, "관리 화면"],
  [{ isSiteAdmin: false, isLoggedIn: true }, "게시판 관리 권한이 없습니다."],
  [{ isSiteAdmin: false, isLoggedIn: false }, "로그인 후 이용해 주세요."],
  [{ isSiteAdmin: false, isLoggedIn: false, isLoadingGuilds: true }, "불러오는 중"],
])("%o이면 '%s'만 보여 준다", (state, text) => {
  jest
    .mocked(useGuildManagement)
    .mockReturnValue({ isLoadingGuilds: false, ...state } as ReturnType<typeof useGuildManagement>);
  const { container } = render(<AdminGate loading="불러오는 중">관리 화면</AdminGate>);
  expect(screen.getByText(text)).toBeInTheDocument();
  expect(container).toHaveTextContent(new RegExp(`^${text}$`));
});
