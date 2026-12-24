export const DONATION_DRAFT_KEY = "donation-draft";

/** 입금자명이 들어 있어, 로그아웃할 때도 지워 다음 사람에게 보이지 않게 한다. */
export const clearDonationDraft = () => {
  try {
    sessionStorage.removeItem(DONATION_DRAFT_KEY);
  } catch {
    // 저장소를 못 쓰면 남긴 것도 없다.
  }
};
