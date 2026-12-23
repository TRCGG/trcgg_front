import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RecruitInput } from "@/data/types/recruit";
import { createRecruit, updateRecruit } from "@/services/recruit";
import { NETWORK_MODE } from "./networkMode";
import { recruitKeys } from "./recruitKeys";

/** recruitId가 null이면 새로 만든다. */
const useSaveRecruit = (guildId: string, recruitId: number | null) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: RecruitInput) =>
      recruitId === null ? createRecruit(guildId, body) : updateRecruit(guildId, recruitId, body),
    networkMode: NETWORK_MODE,
    onSuccess: (saved) => {
      queryClient.setQueryData(recruitKeys.detail(guildId, saved.id), saved);
      queryClient.invalidateQueries({ queryKey: recruitKeys.lists(guildId) });
      queryClient.invalidateQueries({ queryKey: recruitKeys.logs(guildId, saved.id) });
    },
  });
};

export default useSaveRecruit;
