import { useRouter } from "next/router";
import { startDiscordLoginFrom } from "@/utils/discordLogin";

const MyPageLoginPrompt = () => {
  const router = useRouter();

  return (
    <div className="rounded-[14px] border border-surface-cardBorder bg-surface-card px-6 py-12 text-center">
      <p className="text-[15px] text-surface-subtle">로그인하면 내 정보를 볼 수 있어요.</p>
      <button
        type="button"
        onClick={() => startDiscordLoginFrom(router.asPath)}
        className="mt-5 h-10 rounded-lg bg-landing-discord px-5 text-sm font-semibold text-white transition-colors hover:bg-landing-discordHover"
      >
        디스코드로 로그인
      </button>
    </div>
  );
};

export default MyPageLoginPrompt;
