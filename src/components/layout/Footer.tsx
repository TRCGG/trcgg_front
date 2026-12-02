import Link from "next/link";
import TextLogo from "@/assets/images/text-logo.png";
import { DISCORD_SUPPORT_URL } from "@/constants/links";

// 자식은 반드시 <a>여야 한다. Next 12의 next/link는 자식이 <span>이면 href를 렌더하지
// 않아, 푸터가 유일한 전역 내부 링크인데도 크롤러가 콘텐츠 페이지로 이동할 수 없게 된다.
const linkClass = "cursor-pointer text-[13px] text-landing-caption hover:text-primary1";

const LINKS = [
  { href: "/about", label: "서비스 소개" },
  { href: "/guide", label: "이용방법" },
  { href: "/faq", label: "자주 묻는 질문" },
  { href: "/board", label: "게시판" },
  { href: "/donation", label: "후원하기" },
  { href: "/privacy", label: "개인정보처리방침" },
  { href: "/terms", label: "이용약관" },
];

const Footer = () => (
  <footer className="mt-12 w-full border-t border-white/[0.06] bg-footerBg px-6 py-8 md:mt-16">
    <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-x-10 gap-y-4">
      <div className="flex items-center gap-3">
        <Link href="/">
          <a className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={TextLogo.src} alt="GMOK 홈" className="h-6 w-auto" />
          </a>
        </Link>
        <span className="text-[13px] text-landing-caption">
          리그 오브 레전드 길드 내전 전적 검색 · 디스코드 내전 봇
        </span>
      </div>
      <nav aria-label="사이트 링크" className="flex flex-wrap gap-x-5 gap-y-2">
        {LINKS.map(({ href, label }) => (
          <Link key={href} href={href}>
            <a className={linkClass}>{label}</a>
          </Link>
        ))}
        <a href={DISCORD_SUPPORT_URL} target="_blank" rel="noreferrer" className={linkClass}>
          Discord
        </a>
      </nav>
    </div>
    <div className="mx-auto mt-6 max-w-[1160px] border-t border-white/[0.06] pt-4 text-xs leading-6 text-board-meta">
      <p className="m-0">© 2026 GMOK. All rights reserved.</p>
      {/* 라이엇 개발자 정책이 요구하는 고지 문구라 표현을 바꾸지 않는다. */}
      <p className="m-0 mt-1">
        GMOK isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or opinions of
        Riot Games or anyone officially involved in producing or managing Riot Games properties.
        Riot Games, and all associated properties are trademarks or registered trademarks of Riot
        Games, Inc.
      </p>
    </div>
  </footer>
);

export default Footer;
