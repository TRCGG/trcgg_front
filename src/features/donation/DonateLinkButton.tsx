import Link from "next/link";
import { FaHeart } from "react-icons/fa";

/** 길드 드롭다운 옆에 두는 후원 페이지 진입점. 좁은 화면에서는 아이콘만 남긴다. */
const DonateLinkButton = () => (
  <Link href="/donation">
    <a
      aria-label="후원하기"
      title="후원하기"
      className="flex h-[38px] shrink-0 items-center gap-1.5 rounded border border-border2 bg-darkBg2 px-2.5 text-sm text-primary1 transition-colors hover:border-redPopular/60 hover:text-white"
    >
      <FaHeart aria-hidden="true" className="h-3.5 w-3.5 text-redPopular" />
      <span className="hidden sm:inline">후원</span>
    </a>
  </Link>
);

export default DonateLinkButton;
