import React, { useMemo } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { fetchAllRunes, getRuneDataFromCache } from "@/utils/lolData";
import { STALE_TIME } from "@/constants/staleTime";
import Tooltip from "./Tooltip";

interface Props {
  iconPath: string;
  runeName: string;
  width: number;
  height: number;
  alt?: string;
}

const RuneWithTooltip = ({ iconPath, runeName, width, height, alt = "룬" }: Props) => {
  const { data: allRunes } = useQuery({
    queryKey: ["lol-runes"],
    queryFn: fetchAllRunes,
    staleTime: STALE_TIME.HOUR_1,
    gcTime: 1000 * 60 * 60,
    enabled: !!iconPath,
  });

  const runeInfo = useMemo(() => getRuneDataFromCache(allRunes, iconPath), [allRunes, iconPath]);

  if (!iconPath) return null;

  const tooltipContent = runeInfo ? (
    <>
      <div className="font-semibold text-purple-400 mb-1.5">{runeInfo.name}</div>
      {runeInfo.description && (
        <div className="text-surface-subtle leading-relaxed">{runeInfo.description}</div>
      )}
    </>
  ) : (
    <div>{runeName}</div>
  );

  return (
    <Tooltip content={tooltipContent}>
      <div
        style={{
          width: `${width}px`,
          height: `${height}px`,
          display: "block",
          lineHeight: 0,
          borderRadius: "50%",
          backgroundColor: "black",
          overflow: "hidden",
        }}
      >
        <Image
          width={width}
          height={height}
          alt={alt}
          src={`https://ddragon.leagueoflegends.com/cdn/img/${iconPath}`}
          loading="lazy"
          unoptimized
          className="block"
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </Tooltip>
  );
};

export default RuneWithTooltip;
