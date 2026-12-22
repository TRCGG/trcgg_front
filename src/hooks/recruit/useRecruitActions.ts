import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { LanePosition } from "@/data/types/h2h";
import { RecruitDetail } from "@/data/types/recruit";
import {
  applyRecruit,
  cancelRecruitEntry,
  changeRecruitLane,
  removeRecruit,
} from "@/services/recruit";
import { recruitKeys } from "./recruitKeys";

const MOVE_REASON = "다른 모집으로 옮김";

/** 겹치는 신청은 이미 취소됐는데 새 신청이 실패한 경우. 자리를 잃었다고 알려야 한다. */
export class RecruitMoveError extends Error {
  readonly applyError: unknown;

  constructor(applyError: unknown) {
    super("move failed after cancel");
    this.name = "RecruitMoveError";
    this.applyError = applyError;
    // ES5로 다운레벨되면 Error 상속의 프로토타입 체인이 끊겨 instanceof가 실패한다.
    Object.setPrototypeOf(this, RecruitMoveError.prototype);
  }
}

// 기본값이면 오프라인일 때 요청을 미뤄 두어, 창이 닫히지 않고 나중에 뒤늦게 실행된다.
const NETWORK_MODE = "always";

const useRecruitActions = (guildId: string, recruitId: number) => {
  const queryClient = useQueryClient();

  const refreshOthers = () => {
    queryClient.invalidateQueries({ queryKey: recruitKeys.lists(guildId) });
    queryClient.invalidateQueries({ queryKey: recruitKeys.logs(guildId, recruitId) });
  };
  const onSuccess = (detail: RecruitDetail) => {
    queryClient.setQueryData(recruitKeys.detail(guildId, recruitId), detail);
    refreshOthers();
  };
  // 실패는 대개 그사이 자리나 상태가 바뀐 것이라 화면을 최신으로 맞춘다.
  const onError = () => {
    queryClient.invalidateQueries({ queryKey: recruitKeys.detail(guildId, recruitId) });
    refreshOthers();
  };

  const apply = useMutation({
    mutationFn: (lane: LanePosition | null) => applyRecruit(guildId, recruitId, lane),
    networkMode: NETWORK_MODE,
    onSuccess,
    onError,
  });

  const cancel = useMutation({
    mutationFn: (body: { reason: string; memberId?: string }) =>
      cancelRecruitEntry(guildId, recruitId, body),
    networkMode: NETWORK_MODE,
    onSuccess,
    onError,
  });

  const changeLane = useMutation({
    mutationFn: (lane: LanePosition) => changeRecruitLane(guildId, recruitId, lane),
    networkMode: NETWORK_MODE,
    onSuccess,
    onError,
  });

  const move = useMutation({
    mutationFn: async ({ fromIds, lane }: { fromIds: number[]; lane: LanePosition | null }) => {
      let cancelled = 0;
      try {
        await fromIds.reduce(async (previous, fromId) => {
          await previous;
          await cancelRecruitEntry(guildId, fromId, { reason: MOVE_REASON });
          cancelled += 1;
        }, Promise.resolve());
        return await applyRecruit(guildId, recruitId, lane);
      } catch (error) {
        throw cancelled > 0 ? new RecruitMoveError(error) : error;
      }
    },
    networkMode: NETWORK_MODE,
    onSuccess,
    onError,
    onSettled: (_data, _error, { fromIds }) =>
      fromIds.forEach((id) =>
        queryClient.invalidateQueries({ queryKey: recruitKeys.detail(guildId, id) })
      ),
  });

  const remove = useMutation({
    mutationFn: () => removeRecruit(guildId, recruitId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: recruitKeys.lists(guildId) }),
  });

  return { apply, cancel, changeLane, move, remove };
};

export default useRecruitActions;
