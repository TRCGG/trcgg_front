import { useQuery } from "@tanstack/react-query";
import { MyProfile } from "@/data/types/me";
import { getMyProfile } from "@/services/me";
import { STALE_TIME } from "@/constants/staleTime";

export const MY_PROFILE_KEY = ["me", "profile"] as const;

const useMyProfile = (enabled: boolean, refetchInterval: number | false = false) =>
  useQuery<MyProfile>({
    queryKey: MY_PROFILE_KEY,
    queryFn: getMyProfile,
    enabled,
    staleTime: STALE_TIME.MINUTE_1,
    refetchInterval,
  });

export default useMyProfile;
