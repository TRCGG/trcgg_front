import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RecruitSchedule, RecruitScheduleInput } from "@/data/types/recruit";
import {
  createRecruitSchedule,
  getRecruitSchedules,
  removeRecruitSchedule,
  updateRecruitSchedule,
} from "@/services/recruit";
import { STALE_TIME } from "@/constants/staleTime";
import { NETWORK_MODE } from "./networkMode";
import { recruitKeys } from "./recruitKeys";

const useRecruitSchedules = (guildId: string) => {
  const queryClient = useQueryClient();
  const query = useQuery<RecruitSchedule[]>({
    queryKey: recruitKeys.schedules(guildId),
    queryFn: () => getRecruitSchedules(guildId),
    enabled: !!guildId,
    staleTime: STALE_TIME.SECONDS_30,
  });

  // 저장하면서 이번 회차 글이 바로 올라갈 수 있어 모집 목록도 함께 새로 받는다.
  const onSuccess = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: recruitKeys.schedules(guildId) }),
      queryClient.invalidateQueries({ queryKey: recruitKeys.lists(guildId) }),
    ]);

  const save = useMutation({
    mutationFn: ({ id, body }: { id: number | null; body: RecruitScheduleInput }) =>
      id === null ? createRecruitSchedule(guildId, body) : updateRecruitSchedule(guildId, id, body),
    networkMode: NETWORK_MODE,
    onSuccess,
  });

  const toggle = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      updateRecruitSchedule(guildId, id, { isActive }),
    networkMode: NETWORK_MODE,
    onSuccess,
  });

  const remove = useMutation({
    mutationFn: (id: number) => removeRecruitSchedule(guildId, id),
    networkMode: NETWORK_MODE,
    onSuccess,
  });

  return {
    schedules: query.data ?? [],
    isLoading: query.isLoading,
    isLoadingError: query.isLoadingError,
    refetch: query.refetch,
    save,
    toggle,
    remove,
  };
};

export default useRecruitSchedules;
