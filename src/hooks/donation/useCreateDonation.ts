import { useMutation } from "@tanstack/react-query";
import { DonationCreateInput } from "@/data/types/donation";
import { createDonation } from "@/services/donation";

// 승인 대기로만 저장돼 랭킹·최근 리스트가 바로 바뀌지 않으므로 무효화할 캐시가 없다.
const useCreateDonation = () =>
  useMutation({ mutationFn: (input: DonationCreateInput) => createDonation(input) });

export default useCreateDonation;
