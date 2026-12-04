import Image, { StaticImageData } from "next/image";
import { ReactNode } from "react";
import LaneTopLogo from "@/assets/images/lane-top.png";
import LaneJungleLogo from "@/assets/images/lane-jungle.png";
import LaneMidLogo from "@/assets/images/lane-mid.png";
import LaneSupportLogo from "@/assets/images/lane-support.png";
import LaneBottomLogo from "@/assets/images/lane-bottom.png";
import { SummaryStats } from "@/data/types/record";
import FavoriteStarButton from "./FavoriteStarButton";

interface Props {
  riotName: string;
  riotTag: string;
  monthData?: SummaryStats;
  mostLane?: string;
  totalData?: { totalGameCount: number; winCount: number; loseCount: number; winRate: string };
  /** 전적이 없을 때 전적 요약·주 포지션 자리에 대신 보여 줄 안내 */
  notice?: ReactNode;
  /** 프로필 오른쪽(모바일은 아래) 솔로랭크 상자 */
  rankSlot?: ReactNode;
}

const LANES: Record<string, { icon: StaticImageData; label: string }> = {
  TOP: { icon: LaneTopLogo, label: "탑" },
  JUG: { icon: LaneJungleLogo, label: "정글" },
  MID: { icon: LaneMidLogo, label: "미드" },
  ADC: { icon: LaneBottomLogo, label: "원딜" },
  SUP: { icon: LaneSupportLogo, label: "서폿" },
};

interface RecordStatProps {
  label: string;
  wins: number;
  losses: number;
  winRate: string;
}

const RecordStat = ({ label, wins, losses, winRate }: RecordStatProps) => (
  <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
    <span className="text-primary2">{label}</span>
    <span className="text-base font-bold tabular-nums text-surface-heading md:text-lg">
      {winRate}%
    </span>
    <span className="tabular-nums text-landing-body">
      {wins}승 {losses}패
    </span>
  </span>
);

const UserStatsOverview = ({
  riotName,
  riotTag,
  monthData,
  mostLane,
  totalData,
  notice,
  rankSlot,
}: Props) => {
  const lane = mostLane ? (LANES[mostLane] ?? LANES.MID) : null;

  return (
    <section className="flex flex-col gap-[18px] md:flex-row md:items-center md:gap-8">
      <div className="flex min-w-0 flex-1 items-start gap-3.5 md:items-center md:gap-6">
        <span
          aria-hidden="true"
          className="grid h-16 w-16 shrink-0 place-items-center rounded-[24%] border border-surface-chipBorder bg-gradient-to-b from-surface-hoverBg to-surface-card text-[22px] font-bold text-surface-subtle md:h-24 md:w-24 md:text-[32px]"
        >
          {riotName.slice(0, 1)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h1 className="min-w-0 break-all text-[22px] font-bold leading-tight tracking-[-0.6px] text-surface-heading md:text-[30px]">
              {riotName}
              <span className="ml-2 text-[15px] font-normal text-surface-muted md:text-[19px]">
                #{riotTag}
              </span>
            </h1>
            <FavoriteStarButton riotName={riotName} riotTag={riotTag} />
          </div>
          {notice}
          {(totalData || monthData) && (
            <div className="mt-2 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-sm">
              {totalData && (
                <RecordStat
                  label="전체"
                  wins={totalData.winCount}
                  losses={totalData.loseCount}
                  winRate={totalData.winRate}
                />
              )}
              {monthData && (
                <RecordStat
                  label="이번 달"
                  wins={monthData.win}
                  losses={monthData.lose}
                  winRate={monthData.winRate}
                />
              )}
            </div>
          )}
          {lane && (
            <span className="mt-3 inline-flex h-7 items-center gap-1.5 rounded-full border border-surface-chipBorder bg-surface-chip pl-2 pr-3 text-[13px] text-primary1">
              <Image
                src={lane.icon}
                alt=""
                width={16}
                height={16}
                className="h-4 w-4 object-contain"
              />
              주 포지션 {lane.label}
            </span>
          )}
        </div>
      </div>
      {rankSlot && <div className="w-full md:w-[420px] md:shrink-0">{rankSlot}</div>}
    </section>
  );
};

export default UserStatsOverview;
