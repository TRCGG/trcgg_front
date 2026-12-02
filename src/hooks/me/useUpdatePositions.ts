import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MyProfile, RiotLinkPositions } from "@/data/types/me";
import { updateRiotLinkPositions } from "@/services/me";
import { MY_PROFILE_KEY } from "@/hooks/me/useMyProfile";

const useUpdatePositions = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (positions: RiotLinkPositions) => updateRiotLinkPositions(positions),
    onSuccess: (riotLink) =>
      queryClient.setQueryData<MyProfile>(MY_PROFILE_KEY, (prev) =>
        prev ? { ...prev, riotLink } : prev
      ),
  });
};

export default useUpdatePositions;
