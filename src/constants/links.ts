export const DISCORD_SUPPORT_URL = "https://discord.gg/R8SyV4ZFRC";
export const DISCORD_BOT_INSTALL_URL =
  process.env.NEXT_PUBLIC_DISCORD_BOT_INSTALL_URL || DISCORD_SUPPORT_URL;
export const CONTACT_EMAIL = "gtrix0904@gmail.com";
/** 후원 계좌. assets/images/toss-donate-qr.png가 담은 토스 송금 링크와 같은 값이어야 한다. */
export const TOSS_DONATION_ACCOUNT = { bank: "하나은행", accountNo: "18391052002507" } as const;
