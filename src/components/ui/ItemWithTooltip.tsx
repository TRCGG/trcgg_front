import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchAllItems, getItemDataFromCache } from "@/utils/lolData";
import { getItemSprite } from "@/utils/spriteLoader";
import { STALE_TIME } from "@/constants/staleTime";
import Tooltip from "./Tooltip";
import SpriteImage from "./SpriteImage";

interface Props {
  itemId: number;
  width: number;
  height: number;
  className?: string;
  alt?: string;
}

const ItemWithTooltip = ({ itemId, width, height, className = "", alt = "아이템" }: Props) => {
  const { data: allItems } = useQuery({
    queryKey: ["lol-items"],
    queryFn: fetchAllItems,
    staleTime: STALE_TIME.HOUR_1,
    gcTime: 1000 * 60 * 60,
    enabled: itemId !== 0,
  });

  const itemInfo = useMemo(() => getItemDataFromCache(allItems, itemId), [allItems, itemId]);

  if (itemId === 0) return null;

  const tooltipContent = itemInfo ? (
    <>
      <div className="font-semibold text-yellow mb-1.5">{itemInfo.name}</div>
      {itemInfo.plaintext && (
        <div className="text-surface-subtle mb-2 leading-relaxed">{itemInfo.plaintext}</div>
      )}
      {itemInfo.description && (
        <div className="text-surface-muted leading-relaxed mt-2">{itemInfo.description}</div>
      )}
      <div className="mt-2">
        <span className="text-surface-subtle">가격: </span>
        <span className="text-yellow font-semibold">{itemInfo.gold.total}G</span>
      </div>
    </>
  ) : null;

  return (
    <Tooltip content={tooltipContent}>
      <SpriteImage
        spriteData={getItemSprite(itemId)}
        width={width}
        height={height}
        alt={alt}
        fallbackSrc={`https://ddragon.leagueoflegends.com/cdn/${process.env.NEXT_PUBLIC_DDRAGON_VERSION}/img/item/${itemId}.png`}
        className={`rounded-[4px] ${className}`}
      />
    </Tooltip>
  );
};

export default ItemWithTooltip;
