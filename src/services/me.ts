import api from "@/services";
import { unwrap } from "@/services/apiService";
import { MyPageResponse, MyProfile, RiotLinkPositions, RiotLinkView } from "@/data/types/me";

export const getMyProfile = async (): Promise<MyProfile> =>
  unwrap(api.get<MyPageResponse<MyProfile>>("/api/me/profile"));

/** 부포지션을 비우려면 빈 배열을 보낸다. 생략하면 400이다. */
export const updateRiotLinkPositions = async (
  positions: RiotLinkPositions
): Promise<RiotLinkView> =>
  unwrap(api.patch<MyPageResponse<RiotLinkView>>("/api/me/riot-link", positions));
