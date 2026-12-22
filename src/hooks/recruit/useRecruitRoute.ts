import { useRouter } from "next/router";
import { useEffect, useRef } from "react";
import { useGuildContext } from "@/hooks/auth/GuildContext";
import usePageHeader from "@/hooks/common/usePageHeader";

/** 주소의 모집 번호를 읽고, 공유 링크에 실린 클랜이 내 클랜이면 그 클랜으로 바꾼다. */
const useRecruitRoute = () => {
  const { query, isReady } = useRouter();
  const { resolveGuildId } = useGuildContext();
  const { memberGuildId, guilds, isLoadingGuilds } = usePageHeader();
  const applied = useRef(false);

  const linkedGuild = typeof query.guild === "string" ? query.guild : null;
  const isMyGuild = guilds.some((guild) => guild.id === linkedGuild);

  // 한 번만 맞춘다. 그 뒤에 사용자가 직접 클랜을 바꾸면 그 선택을 따른다.
  useEffect(() => {
    if (applied.current || !linkedGuild || isLoadingGuilds) return;
    applied.current = true;
    if (isMyGuild) resolveGuildId(linkedGuild);
  }, [linkedGuild, isLoadingGuilds, isMyGuild, resolveGuildId]);

  const id = Number(query.recruitId);
  const recruitId = Number.isInteger(id) && id > 0 ? id : null;
  return { guildId: memberGuildId, recruitId, isInvalidId: isReady && recruitId === null };
};

export default useRecruitRoute;
