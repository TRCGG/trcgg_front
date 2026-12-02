import Link from "next/link";
import { useState } from "react";
import Avatar from "@/components/ui/Avatar";
import { RiotLinkView } from "@/data/types/me";
import copyText from "@/utils/clipboard";
import { formatDate, summonerPath } from "@/features/mypage/mypageFormat";

interface Props {
  username: string;
  avatar?: string | null;
  joinDate: string | null;
  riotLink: RiotLinkView | null;
  notify: (message: string) => void;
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

const RiotLogo = ({ linked }: { linked: boolean }) => (
  <svg
    role="img"
    aria-label="Riot Games"
    width={12}
    height={12}
    viewBox="0 0 24 24"
    className={`shrink-0 ${linked ? "fill-mypage-riotRed" : "fill-mypage-muted"}`}
  >
    <path d="M13.458.86 0 7.093l3.353 12.761 2.552-.313-.701-8.024.838-.373 1.447 8.202 4.361-.535-.775-8.857.83-.37 1.591 9.025 4.412-.542-.849-9.708.84-.374 1.74 9.87L24 17.318V3.5Zm.316 19.356.222 1.256L24 23.14v-4.18l-10.22 1.256Z" />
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
      notify("복사하지 못했습니다.");
    } finally {
      setIsCopying(false);
    }
  };

  return (
    <span className="inline-flex h-8 items-center rounded-full border border-mypage-chipBorder bg-mypage-chip pr-1 text-[13px] has-[a:hover]:border-mypage-hoverBorder">
      <Link href={summonerPath(riotName, riotTag)}>
        <a
          title="전적 보기"
          className="inline-flex h-[30px] items-center gap-2 rounded-full pl-2.5 pr-1.5 text-mypage-muted transition-colors hover:bg-mypage-riotHoverBg hover:text-blueText"
        >
          <RiotLogo linked />
          <span>
            <b className="text-mypage-heading">{riotName}</b>
            <span className="ml-1 text-mypage-muted">#{riotTag}</span>
          </span>
          <ChevronIcon size={12} />
        </a>
      </Link>
      <span aria-hidden="true" className="mx-0.5 h-3.5 w-px bg-mypage-chipBorder" />
      <button
        type="button"
        onClick={handleCopy}
        disabled={isCopying}
        aria-label="롤 계정 복사"
        className="flex h-[26px] w-[26px] items-center justify-center rounded-full text-mypage-muted transition-colors hover:bg-mypage-copyHoverBg hover:text-primary1"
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

// TODO(TRC-357): 연동 페이지가 생기면 그 경로로 이동시킨다.
const RiotLinkButton = () => (
  <button
    type="button"
    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-mypage-accent px-5 text-sm font-bold text-white transition-colors hover:bg-mypage-accentHover max-md:w-full"
  >
    <LinkIcon />
    라이엇 계정 연동하기
    <span aria-hidden="true">›</span>
  </button>
);

const RiotLinkPrompt = () => (
  <div className="flex basis-full flex-col gap-4 border-t border-mypage-rowLine pt-5 md:ml-4 md:flex-1 md:basis-0 md:border-l md:border-t-0 md:pl-6 md:pt-0 lg:flex-row lg:items-center lg:gap-8">
    <div className="min-w-0">
      <p className="text-base font-bold text-mypage-heading">
        라이엇 계정을 연동하고 더 많은 기능을 이용하세요.
      </p>
      <p className="mt-1 text-[13px] leading-[1.6] text-mypage-muted">
        포지션 설정, 전적 조회, 부계정 연동 등 GMOK의 모든 기능을 사용할 수 있습니다.
      </p>
    </div>
    <RiotLinkButton />
  </div>
);

const UnlinkedBadge = () => (
  <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-mypage-chipBorder bg-mypage-chip px-3 text-[13px] text-mypage-muted">
    <RiotLogo linked={false} />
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
    <dt className="text-xs text-mypage-muted">{label}</dt>
    <dd className={`text-[13px] tabular-nums ${dim ? "text-mypage-muted" : "text-mypage-subtle"}`}>
      {value}
    </dd>
  </div>
);

const MyProfileHeader = ({ username, avatar, joinDate, riotLink, notify }: Props) => (
  <section
    aria-label="프로필"
    className="mb-4 rounded-[14px] border border-mypage-cardBorder bg-mypage-card px-6 pt-6"
  >
    <div className="flex flex-wrap items-center gap-5 pb-6">
      <Avatar src={avatar} name={username} size={72} className="text-[28px] font-bold" />
      <div className="min-w-0">
        <h2 className="text-2xl font-bold tracking-[-0.02em] text-mypage-heading">{username}</h2>
        <div className="mt-2.5 flex flex-wrap items-center">
          {riotLink ? <RiotChip riotLink={riotLink} notify={notify} /> : <UnlinkedBadge />}
        </div>
      </div>
      {!riotLink && <RiotLinkPrompt />}
    </div>
    <dl
      aria-label="계정 날짜"
      className="flex flex-wrap items-center gap-x-10 gap-y-2 border-t border-mypage-rowLine py-4"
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
