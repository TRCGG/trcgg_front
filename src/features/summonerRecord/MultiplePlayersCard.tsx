import Link from "next/link";
import CardWithTitle from "@/components/ui/CardWithTitle";
import { MultiplePlayerInfo } from "@/data/types/record";

interface Props {
  riotName: string;
  players: MultiplePlayerInfo[];
}

const summonerPath = (player: MultiplePlayerInfo) =>
  `/summoners/${encodeURIComponent(player.riotName)}/${encodeURIComponent(player.riotNameTag)}`;

const MultiplePlayersCard = ({ riotName, players }: Props) => (
  <main className="mt-14 flex flex-col gap-3">
    <p className="text-[13px] text-surface-muted">
      해당 클랜 내{" "}
      <span className="font-semibold text-surface-heading">&quot;{riotName}&quot;</span> 유저에 대한
      검색 결과입니다.
    </p>
    <CardWithTitle title={`검색 결과 ${players.length}명`}>
      <ul className="flex flex-col gap-1">
        {players.map((player) => (
          <li key={player.playerCode}>
            <Link href={summonerPath(player)}>
              <a className="group flex h-12 items-center justify-between gap-3 rounded-lg px-3 transition-colors hover:bg-surface-rowHover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blueText">
                <span className="min-w-0 truncate text-sm">
                  <span className="font-medium text-surface-heading">{player.riotName}</span>
                  <span className="ml-1 text-surface-muted">#{player.riotNameTag}</span>
                </span>
                <svg
                  aria-hidden="true"
                  width={14}
                  height={14}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0 text-surface-muted transition-transform group-hover:translate-x-0.5 group-hover:text-surface-heading"
                >
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </a>
            </Link>
          </li>
        ))}
      </ul>
    </CardWithTitle>
  </main>
);

export default MultiplePlayersCard;
