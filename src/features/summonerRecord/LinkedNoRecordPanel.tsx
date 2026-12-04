import { RiotRankView } from "@/data/types/record";
import UserStatsOverview from "@/features/matchHistory/UserStatsOverview";
import SoloRankPanel from "@/features/matchHistory/SoloRankPanel";
import { toSoloRankState } from "@/features/matchHistory/soloRankState";

interface Props {
  riotName: string;
  riotTag: string;
  guildName?: string;
  rank: RiotRankView;
}

const LinkedNoRecordPanel = ({ riotName, riotTag, guildName, rank }: Props) => (
  <main className="mt-6 md:mt-9">
    <UserStatsOverview
      riotName={riotName}
      riotTag={riotTag}
      notice={
        <div className="mt-2 text-sm leading-relaxed">
          <p className="font-medium text-primary1">
            아직 {guildName ? `${guildName} 클랜의 ` : ""}내전 기록이 없어요
          </p>
          <p className="text-surface-muted">내전 리플이 올라오면 여기에 전적이 쌓여요.</p>
        </div>
      }
      rankSlot={<SoloRankPanel state={toSoloRankState({ rank, viewerLink: undefined })} />}
    />
  </main>
);

export default LinkedNoRecordPanel;
