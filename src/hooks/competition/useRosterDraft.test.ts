import { act, renderHook } from "@testing-library/react";
import type { CompetitionPosition, CompetitionTeamWithRoster } from "@/data/types/competition";
import useRosterDraft, { MAX_TEAMS } from "./useRosterDraft";

const member = (playerCode: string, position: CompetitionPosition | null = null) => ({
  playerCode,
  riotName: playerCode,
  riotNameTag: "KR1",
  position,
});

const NO_RECORD = { games: 0, win: 0, lose: 0 };
const team = (
  id: number,
  roster: ReturnType<typeof member>[] = [],
  captainPlayerCode: string | null = null
): CompetitionTeamWithRoster => ({
  id,
  competitionId: 1,
  name: `팀${id}`,
  captainPlayerCode,
  isWinner: false,
  createDate: "2026-12-01T00:00:00.000Z",
  roster,
  records: { scrim: NO_RECORD, preliminary: NO_RECORD, main: NO_RECORD },
});

const setup = (teams: CompetitionTeamWithRoster[]) =>
  renderHook(({ server, ready }) => useRosterDraft(server, ready), {
    initialProps: { server: teams, ready: true },
  });

const codes = (result: ReturnType<typeof setup>["result"]) =>
  result.current.teams.map(({ members }) => members.map(({ playerCode }) => playerCode));

it("서버 팀을 받을 때까지 비워 두고, 받으면 라인 순으로 채운다", () => {
  const server = [team(1, [member("sup", "SUP"), member("top", "TOP")])];
  const { result, rerender } = renderHook(({ ready }) => useRosterDraft(server, ready), {
    initialProps: { ready: false },
  });
  expect(result.current.teams).toEqual([]);
  rerender({ ready: true });
  expect(codes(result)).toEqual([["top", "sup"]]);
});

it("편집 중에 같은 팀 구성을 다시 받아도 초안을 덮어쓰지 않는다", () => {
  const { result, rerender } = setup([team(1)]);
  act(() => result.current.renameTeam(0, "새 이름"));

  rerender({ server: [team(1)], ready: true });
  expect(result.current.teams[0].name).toBe("새 이름");

  rerender({ server: [team(1), team(2)], ready: true });
  expect(result.current.teams.map(({ name }) => name)).toEqual(["팀1", "팀2"]);
});

it("다른 팀으로 옮기면 원래 팀에서 빠지고 팀장도 풀린다", () => {
  const { result } = setup([team(1, [member("a")], "a"), team(2)]);

  act(() => result.current.place(member("a"), 1));

  expect(codes(result)).toEqual([[], ["a"]]);
  expect(result.current.teams[0].captainPlayerCode).toBeNull();
  expect(result.current.placedCount).toBe(1);
});

it("같은 팀에 다시 놓으면 팀장을 유지하고 중복되지 않는다", () => {
  const { result } = setup([team(1, [member("a")], "a")]);
  act(() => result.current.place(member("a"), 0));
  expect(codes(result)).toEqual([["a"]]);
  expect(result.current.teams[0].captainPlayerCode).toBe("a");
});

it.each(["unplace", "removeMember"] as const)("%s로 팀장을 빼면 팀장도 풀린다", (action) => {
  const { result } = setup([team(1, [member("a"), member("b")], "a")]);
  act(() =>
    action === "unplace" ? result.current.unplace("a") : result.current.removeMember(0, "a")
  );
  expect(codes(result)).toEqual([["b"]]);
  expect(result.current.teams[0].captainPlayerCode).toBeNull();
});

it("팀은 최대 개수까지만 늘어난다", () => {
  const { result } = setup(Array.from({ length: MAX_TEAMS - 1 }, (_, i) => team(i + 1)));
  act(() => result.current.addTeam());
  act(() => result.current.addTeam());
  expect(result.current.teams).toHaveLength(MAX_TEAMS);
  expect(result.current.canAddTeam).toBe(false);
});

it("저장할 때 남은 팀 전체를 보내고 새 팀에는 id가 없다", () => {
  const { result } = setup([team(1, [member("a")], "a"), team(2)]);
  act(() => result.current.removeTeam(1));
  act(() => result.current.addTeam());
  act(() => result.current.renameTeam(1, " 신생 "));

  expect(result.current.toPayload()).toEqual({
    teams: [
      { id: 1, name: "팀1", captainPlayerCode: "a", members: [{ playerCode: "a" }] },
      { id: undefined, name: "신생", captainPlayerCode: null, members: [] },
    ],
  });
});

describe("저장 전 검증", () => {
  it("팀이 없거나 이름이 비었거나 겹치면 막는다", () => {
    expect(setup([]).result.current.validate()).toContain("하나 이상");

    const { result } = setup([team(1), team(2)]);
    expect(result.current.validate()).toBeNull();
    act(() => result.current.renameTeam(1, " "));
    expect(result.current.validate()).toContain("모두 입력");
    act(() => result.current.renameTeam(1, "팀1 "));
    expect(result.current.validate()).toContain("중복");
  });
});

it("서버에 저장된 편성과 다를 때만 저장하지 않은 것으로 본다", () => {
  const { result, rerender } = setup([team(1, [member("a", "TOP"), member("b", "TOP")])]);
  expect(result.current.isDirty).toBe(false);

  act(() => result.current.place(member("a", "TOP"), 0));
  expect(codes(result)).toEqual([["b", "a"]]);
  expect(result.current.isDirty).toBe(false);

  act(() => result.current.removeMember(0, "a"));
  expect(result.current.isDirty).toBe(true);

  rerender({ server: [team(1, [member("b", "TOP")])], ready: true });
  expect(result.current.isDirty).toBe(false);
});
