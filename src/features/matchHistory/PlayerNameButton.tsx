import Link from "next/link";
import React from "react";

const PlayerNameButton = ({
  name,
  tag,
  isCenter = true,
  className,
}: {
  name: string;
  tag: string;
  isCenter?: boolean;
  className?: string;
}) => {
  return (
    // 왼쪽 정렬일 때는 칸 전체가 아니라 이름 너비에 맞춘다. 칸에 맞추면 툴팁이 칸
    // 한가운데에 떠서 커서와 멀어지고, 이름 밖 빈 공간에서도 툴팁이 뜬다.
    <div className={`relative group min-w-0 ${isCenter ? "w-full" : "w-fit max-w-full"}`}>
      {/* 레거시 next/link(Next 12)는 className을 <a>로 전달하지 않으므로, 실제 <a href>를
          자식으로 두어 우클릭 → 새 탭 열기를 지원하고 말줄임 스타일은 <a>에 직접 적용한다. */}
      <Link href={`/summoners/${encodeURIComponent(name)}/${encodeURIComponent(tag)}`} passHref>
        {/* href는 passHref로 런타임에 주입되므로 정적 분석 규칙을 이 <a>에 한해 비활성화 */}
        {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
        <a
          className={`block truncate w-full cursor-pointer ${isCenter ? "text-center" : "text-left"} ${className ?? ""}`}
        >
          {name}
        </a>
      </Link>
      <div className="absolute bottom-full left-1/2 z-10 mb-2 hidden w-max -translate-x-1/2 whitespace-nowrap px-3 py-1.5 text-[13px] group-hover:block rounded-lg border border-surface-toastBorder bg-surface-toast text-primary1 shadow-[0_8px_24px_theme(colors.black/0.45)]">
        <span>{name}</span>
        <span className="text-surface-muted"> #{tag}</span>
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-full -mt-[5px] -translate-x-1/2 h-2.5 w-2.5 rotate-45 border-b border-r border-surface-toastBorder bg-surface-toast"
        />
      </div>
    </div>
  );
};

export default PlayerNameButton;
