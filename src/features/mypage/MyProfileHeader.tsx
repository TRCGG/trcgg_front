import Link from "next/link";
import { useState } from "react";
import Avatar from "@/components/ui/Avatar";
import RiotLogo from "@/components/ui/RiotLogo";
import { RiotLinkView } from "@/data/types/me";
import copyText from "@/utils/clipboard";
import type { ShowToast } from "@/hooks/common/useToastMessage";
import { formatDate, summonerPath } from "@/features/mypage/mypageFormat";
import { RIOT_LINK_PATH } from "@/features/mypage/riotLink/riotLinkPath";

interface Props {
  username: string;
  avatar?: string | null;
  joinDate: string | null;
  riotLink: RiotLinkView | null;
  notify: ShowToast;
}

const ChevronIcon = ({ size }: { size: number }) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.4}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 6l6 6-6 6" />
  </svg>
);

const CopyIcon = () => (
  <svg
    aria-hidden="true"
    width={13}
    height={13}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
  >
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V6a2 2 0 012-2h9" />
  </svg>
);

const RiotChip = ({ riotLink, notify }: Pick<Props, "notify"> & { riotLink: RiotLinkView }) => {
  const { riotName, riotTag } = riotLink;
  const [isCopying, setIsCopying] = useState(false);

  const handleCopy = async () => {
    setIsCopying(true);
    try {
      await copyText(`${riotName}#${riotTag}`);
      notify("라이엇 ID를 복사했습니다.");
    } catch {
      notify("복사하지 못했습니다.", { tone: "error" });
    } finally {
      setIsCopying(false);
    }
  };

  return (
    <span className="inline-flex h-8 items-center rounded-full border border-surface-chipBorder bg-surface-chip pr-1 text-[13px] has-[a:hover]:border-surface-hoverBorder">
      <Link href={summonerPath(riotName, riotTag)}>
        <a
          title="전적 보기"
          className="inline-flex h-[30px] items-center gap-2 rounded-full pl-1.5 pr-1.5 text-surface-muted transition-colors hover:bg-surface-riotHoverBg hover:text-blueText"
        >
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-surface-riotRed">
            <RiotLogo size={12} className="fill-surface-riotOffWhite" />
          </span>
          <span>
            <span className="font-medium text-surface-heading">{riotName}</span>
            <span className="ml-1 text-surface-muted">#{riotTag}</span>
          </span>
          <ChevronIcon size={12} />
        </a>
      </Link>
      <span aria-hidden="true" className="mx-0.5 h-3.5 w-px bg-surface-chipBorder" />
      <button
        type="button"
        onClick={handleCopy}
        disabled={isCopying}
        aria-label="롤 계정 복사"
        className="flex h-[26px] w-[26px] items-center justify-center rounded-full text-surface-muted transition-colors hover:bg-surface-copyHoverBg hover:text-primary1"
      >
        <CopyIcon />
      </button>
    </span>
  );
};

const LinkIcon = () => (
  <svg
    aria-hidden="true"
    width={15}
    height={15}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M10 13a5 5 0 007.07 0l3-3a5 5 0 00-7.07-7.07l-1.5 1.5" />
    <path d="M14 11a5 5 0 00-7.07 0l-3 3a5 5 0 007.07 7.07l1.5-1.5" />
  </svg>
);

const RiotLinkButton = () => (
  <Link href={RIOT_LINK_PATH}>
    <a className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-surface-accent px-5 text-sm font-semibold text-white shadow-[0_8px_24px_-6px_theme(colors.surface.accent/0.7)] transition-[background-color,box-shadow,transform] hover:bg-surface-accentHover hover:shadow-[0_10px_28px_-6px_theme(colors.surface.accent/0.9)] active:scale-[0.97] max-md:w-full">
      <LinkIcon />
      라이엇 계정 연동하기
      <span
        aria-hidden="true"
        className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
      >
        ›
      </span>
    </a>
  </Link>
);

const RiotLinkPrompt = () => (
  <div className="relative flex basis-full flex-col gap-4 overflow-hidden rounded-xl border border-surface-accentBorder bg-gradient-to-br from-surface-accentBg to-surface-ctaEnd p-5 md:ml-2 md:flex-1 md:basis-0 lg:flex-row lg:items-center lg:gap-6">
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -right-12 -top-20 h-48 w-48 rounded-full bg-surface-accent/10 blur-3xl"
    />
    <div className="relative flex min-w-0 items-start gap-3.5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-riotRed shadow-[0_8px_20px_-8px_theme(colors.surface.riotRed/0.8)]">
        <RiotLogo size={22} className="fill-surface-riotOffWhite" />
      </span>
      <div className="min-w-0">
        <p className="text-base font-semibold text-surface-heading">
          라이엇 계정을 연동하고 더 많은 기능을 이용하세요.
        </p>
        <p className="mt-1 text-[13px] leading-[1.6] text-surface-subtle">
          포지션 설정, 내 전적 조회, 부계정 연동 등 GMOK의 모든 기능을 사용할 수 있습니다.
        </p>
      </div>
    </div>
    <div className="relative">
      <RiotLinkButton />
    </div>
  </div>
);

const UnlinkedBadge = () => (
  <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-surface-chipBorder bg-surface-chip px-3 text-[13px] text-surface-muted">
    <RiotLogo className="fill-surface-muted" />
    라이엇 계정 미연동
  </span>
);

const DateItem = ({
  label,
  value,
  dim = false,
}: {
  label: string;
  value: string;
  dim?: boolean;
}) => (
  <div className="flex items-baseline gap-3">
    <dt className="text-xs text-surface-muted">{label}</dt>
    <dd
      className={`text-[13px] tabular-nums ${dim ? "text-surface-muted" : "text-surface-subtle"}`}
    >
      {value}
    </dd>
  </div>
);

const MyProfileHeader = ({ username, avatar, joinDate, riotLink, notify }: Props) => (
  <section
    aria-label="프로필"
    className="mb-4 rounded-[14px] border border-surface-cardBorder bg-surface-card px-6 pt-6"
  >
    <div className="flex flex-wrap items-center gap-5 pb-6">
      <Avatar src={avatar} name={username} size={72} className="text-[28px] font-semibold" />
      <div className="min-w-0">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-surface-heading">
          {username}
        </h2>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {riotLink ? (
            <>
              <RiotChip riotLink={riotLink} notify={notify} />
              <Link href={RIOT_LINK_PATH}>
                <a className="inline-flex h-8 items-center rounded-full px-2.5 text-[13px] text-surface-muted transition-colors hover:bg-surface-hoverBg hover:text-surface-heading">
                  변경
                </a>
              </Link>
            </>
          ) : (
            <UnlinkedBadge />
          )}
        </div>
      </div>
      {!riotLink && <RiotLinkPrompt />}
    </div>
    <dl
      aria-label="계정 날짜"
      className="flex flex-wrap items-center gap-x-10 gap-y-2 border-t border-surface-rowLine py-4"
    >
      <DateItem label="GMOK 가입" value={joinDate ? formatDate(joinDate) : "-"} />
      <DateItem
        label="라이엇 연동"
        value={riotLink ? formatDate(riotLink.verifiedDate) : "미연동"}
        dim={!riotLink}
      />
    </dl>
  </section>
);

export default MyProfileHeader;
