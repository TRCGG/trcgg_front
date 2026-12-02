import Link from "next/link";

/** 메인 검색창 아래에 두는 후원 페이지 진입점. */
const DonateLinkButton = () => (
  <Link href="/donation">
    <a className="group flex h-9 shrink-0 items-center gap-1.5 rounded px-3 text-sm transition-colors hover:bg-white/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueText">
      <svg
        aria-hidden="true"
        className="h-4 w-4 fill-transparent text-primary3 transition-colors group-hover:fill-blueText group-hover:text-blueText"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 00-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 000-7.8z" />
      </svg>
      <span className="text-primary3">서버 운영을 응원해 주세요</span>
      <span aria-hidden="true" className="text-primary3">
        ·
      </span>
      <span className="text-primary2 transition-colors group-hover:text-primary1">후원하기 ›</span>
    </a>
  </Link>
);

export default DonateLinkButton;
