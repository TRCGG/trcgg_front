import api from "@/services";
import { unwrap } from "@/services/apiService";
import {
  DonationCreateInput,
  DonationCreateResult,
  DonationRankingItem,
  DonationRecentItem,
  DonationResponse,
} from "@/data/types/donation";

/** month: KST 기준 'YYYY-MM' */
export const getDonationRanking = async (
  month: string,
  limit: number
): Promise<DonationRankingItem[]> =>
  unwrap(
    api.get<DonationResponse<DonationRankingItem[]>>("/api/donations/ranking", {
      month,
      limit: String(limit),
    })
  );

export const getRecentDonations = async (limit: number): Promise<DonationRecentItem[]> =>
  unwrap(
    api.get<DonationResponse<DonationRecentItem[]>>("/api/donations/recent", {
      limit: String(limit),
    })
  );

export const createDonation = async (input: DonationCreateInput): Promise<DonationCreateResult> =>
  unwrap(api.post<DonationResponse<DonationCreateResult>>("/api/donations", input));
