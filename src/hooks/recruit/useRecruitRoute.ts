import { useEffect, useRef } from "react";
import { useGuildContext } from "@/hooks/auth/GuildContext";
import usePathParams from "@/hooks/navigation/usePathParams";
import useQueryParams from "@/hooks/navigation/useQueryParams";
import usePageHeader from "@/hooks/common/usePageHeader";
import parsePositiveInt from "@/utils/parsePositiveInt";

/** 주소의 모집 번호를 읽고, 공유 링크에 실린 클랜이 내 클랜이면 그 클랜으로 바꾼다. */
const useRecruitRoute = () => {
  const { isReady, params } = usePathParams("/recruits/[recruitId]");
  const { params: query } = useQueryParams();
  const { resolveGuildId } = useGuildContext();
  const { memberGuildId, guilds, isLoadingGuilds } = usePageHeader();
  const applied = useRef(false);

  const linkedGuild = query.get("guild");
  const isMyGuild = guilds.some((guild) => guild.id === linkedGuild);

  // 한 번만 맞춘다. 그 뒤에 사용자가 직접 클랜을 바꾸면 그 선택을 따른다.
  useEffect(() => {
    if (applied.current || !linkedGuild || isLoadingGuilds) return;
    applied.current = true;
    if (isMyGuild) resolveGuildId(linkedGuild);
  }, [linkedGuild, isLoadingGuilds, isMyGuild, resolveGuildId]);

  const recruitId = parsePositiveInt(params.recruitId);
  return { guildId: memberGuildId, recruitId, isInvalidId: isReady && recruitId === null };
};

export default useRecruitRoute;
