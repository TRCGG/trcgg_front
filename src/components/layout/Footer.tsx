import Link from "next/link";
import Wordmark from "@/assets/images/wordmark-light.png";
import { DISCORD_SUPPORT_URL } from "@/constants/links";

// 자식은 반드시 <a>여야 한다. Next 12의 next/link는 자식이 <span>이면 href를 렌더하지
// 않아, 푸터가 유일한 전역 내부 링크인데도 크롤러가 콘텐츠 페이지로 이동할 수 없게 된다.
const linkClass = "text-[13px] text-landing-caption transition-colors hover:text-primary1";
const metaLinkClass = "transition-colors hover:text-primary1";

type FooterLink = { href: string; label: string; external?: boolean };

const LINK_GROUPS: { title: string; links: FooterLink[] }[] = [
  {
    title: "서비스",
    links: [
      { href: "/about", label: "서비스 소개" },
      { href: "/guide", label: "이용방법" },
      { href: "/faq", label: "자주 묻는 질문" },
      { href: "/board", label: "게시판" },
    ],
  },
  {
    title: "커뮤니티",
    links: [
      { href: "/donation", label: "후원하기" },
      { href: DISCORD_SUPPORT_URL, label: "Discord", external: true },
    ],
  },
];

const FooterLinkItem = ({ href, label, external }: FooterLink) =>
  external ? (
    <a href={href} target="_blank" rel="noreferrer" className={linkClass}>
      {label}
    </a>
  ) : (
    <Link href={href}>
      <a className={linkClass}>{label}</a>
    </Link>
  );

const Footer = () => (
  <footer className="mt-12 w-full border-t border-white/[0.06] bg-footerBg px-6 pb-10 pt-12 md:mt-16">
    <div className="mx-auto max-w-[1160px]">
      <div className="flex flex-col gap-10 md:flex-row md:justify-between">
        <div className="md:max-w-[680px]">
          <Link href="/">
            <a className="inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={Wordmark.src} alt="GMOK 홈" className="h-5 w-auto" />
            </a>
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-board-meta">
            <span>© 2026 GMOK. All rights reserved.</span>
            <Link href="/privacy">
              <a className={metaLinkClass}>개인정보처리방침</a>
            </Link>
            <Link href="/terms">
              <a className={metaLinkClass}>이용약관</a>
            </Link>
          </div>
          {/* 라이엇 개발자 정책이 요구하는 고지 문구라 표현을 바꾸지 않는다. */}
          <p className="m-0 mt-4 text-[11px] leading-5 text-board-faint">
            GMOK isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or opinions of
            Riot Games or anyone officially involved in producing or managing Riot Games properties.
            Riot Games, and all associated properties are trademarks or registered trademarks of
            Riot Games, Inc.
          </p>
        </div>
        <nav aria-label="사이트 링크" className="flex gap-16 md:gap-20">
          {LINK_GROUPS.map(({ title, links }) => (
            <div key={title}>
              <div className="mb-3 text-[11px] text-board-faint">{title}</div>
              <div className="flex flex-col items-start gap-2">
                {links.map((link) => (
                  <FooterLinkItem key={link.href} {...link} />
                ))}
              </div>
            </div>
          ))}
        </nav>
      </div>
    </div>
  </footer>
);

export default Footer;
