import TextCard from "@/components/ui/TextCard";
import { startDiscordLoginFrom } from "@/utils/discordLogin";
import { currentPath } from "@/utils/urlPath";

/** 헤더의 로그인 버튼과 달리 로그인한 뒤 이 화면으로 돌아온다. */
const LoginRequired = ({ text = "로그인 후 이용해주세요" }: { text?: string }) => (
  <TextCard text={text}>
    <button
      type="button"
      onClick={() => startDiscordLoginFrom(currentPath())}
      className="mt-2 h-10 rounded-lg bg-landing-discord px-5 text-sm font-semibold text-white transition-colors hover:bg-landing-discordHover"
    >
      디스코드로 로그인
    </button>
  </TextCard>
);

export default LoginRequired;
