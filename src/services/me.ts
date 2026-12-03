import api from "@/services";
import { unwrap } from "@/services/apiService";
import {
  MyPageResponse,
  MyProfile,
  RiotAccountLookup,
  RiotIdInput,
  RiotLinkChallenge,
  RiotLinkPositions,
  RiotLinkView,
} from "@/data/types/me";

export const getMyProfile = async (): Promise<MyProfile> =>
  unwrap(api.get<MyPageResponse<MyProfile>>("/api/me/profile"));

/** 부포지션을 비우려면 빈 배열을 보낸다. 생략하면 400이다. */
export const updateRiotLinkPositions = async (
  positions: RiotLinkPositions
): Promise<RiotLinkView> =>
  unwrap(api.patch<MyPageResponse<RiotLinkView>>("/api/me/riot-link", positions));

export const lookupRiotAccount = async ({
  riotName,
  riotTag,
}: RiotIdInput): Promise<RiotAccountLookup> =>
  unwrap(
    api.get<MyPageResponse<RiotAccountLookup>>("/api/me/riot-link/lookup", { riotName, riotTag })
  );

/** 다시 부르면 새 아이콘으로 덮어쓴다. */
export const createRiotLinkChallenge = async (
  input: RiotIdInput & RiotLinkPositions
): Promise<RiotLinkChallenge> =>
  unwrap(api.post<MyPageResponse<RiotLinkChallenge>>("/api/me/riot-link/challenge", input));

export const verifyRiotLink = async (): Promise<RiotLinkView> =>
  unwrap(api.post<MyPageResponse<RiotLinkView>>("/api/me/riot-link/verify"));
