import { useCallback, useEffect, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { GuildInfo, MeResponse } from "@/data/types/auth";
import { isApiError } from "@/services/apiError";
import { getGuilds, getMe } from "@/services/auth";
import { getGuildById } from "@/services/guildMember";
import { useGuildContext } from "@/hooks/auth/GuildContext";
import usePublicGuilds from "@/hooks/auth/usePublicGuilds";
import { GuildDetail, hasMinRole } from "@/data/types/guildMember";
import { STALE_TIME } from "@/constants/staleTime";

// 401은 비로그인이라는 정상 답이다. 그 밖의 실패는 로그인 여부를 모르는 상태다.
const isCheckFailure = (error: unknown) => !!error && !(isApiError(error) && error.status === 401);

const encodeGuildId = (id: string): string => btoa(id);

// 내 길드와 겹치는 공개 길드는 role·nick이 있는 내 길드 항목을 남긴다
const mergeGuilds = (myGuilds: GuildInfo[], publicGuilds: GuildInfo[]): GuildInfo[] => {
  const myGuildIds = new Set(myGuilds.map((guild) => guild.id));
  return [...myGuilds, ...publicGuilds.filter((guild) => !myGuildIds.has(guild.id))];
};

const useGuildManagement = () => {
  const queryClient = useQueryClient();
  const { guildId: selectedGuildId, setGuildId, replaceStaleGuildId } = useGuildContext();

  const {
    data: guildsData,
    isLoading: isLoadingMyGuilds,
    error: guildsError,
  } = useQuery<GuildInfo[]>({
    queryKey: ["guilds"],
    queryFn: () => getGuilds(),
    retryOnMount: false,
    staleTime: STALE_TIME.MINUTES_5,
    refetchOnWindowFocus: false,
  });

  const { publicGuilds, isLoadingPublicGuilds } = usePublicGuilds();

  const {
    data: meData,
    isPending: isAuthPending,
    error: meError,
  } = useQuery<MeResponse["data"]>({
    queryKey: ["me"],
    queryFn: () => getMe(),
    // 실패 안내가 뜰 때 이 훅이 새로 붙는다. 그때 다시 조회하면 로딩과 실패 안내가 끝없이 번갈아 나온다.
    retryOnMount: false,
    staleTime: STALE_TIME.MINUTE_1,
  });

  const isLoadingGuilds = isLoadingMyGuilds || isLoadingPublicGuilds;

  const myGuildIds = useMemo(
    () => new Set((guildsData ?? []).map((guild) => encodeGuildId(guild.id))),
    [guildsData]
  );

  const guilds = useMemo(
    () =>
      mergeGuilds(guildsData ?? [], publicGuilds).map((guild) => ({
        ...guild,
        id: encodeGuildId(guild.id),
      })),
    [guildsData, publicGuilds]
  );

  // 저장된 선택이 목록에 없으면(세션 만료, 탈퇴 등) 첫 길드를 쓰되 저장값은 덮어쓰지 않는다
  const guildId = guilds.some((guild) => guild.id === selectedGuildId)
    ? selectedGuildId
    : (guilds[0]?.id ?? "");

  const isMember = myGuildIds.has(guildId);
  const hasOwnGuild = myGuildIds.size > 0;

  const isLoggedIn = useMemo(() => {
    return !!meData?.user?.username;
  }, [meData]);

  // 다시 받다가 실패한 경우는 이전 응답이 남아 있어 그대로 쓴다.
  const isAuthError =
    (meData === undefined && isCheckFailure(meError)) ||
    (isLoggedIn && guildsData === undefined && isCheckFailure(guildsError));

  const retryAuth = useCallback(() => {
    [["me"], ["guilds"], ["publicGuilds"]].forEach((queryKey) =>
      queryClient.refetchQueries({ queryKey, exact: true })
    );
  }, [queryClient]);

  const userId = meData?.user?.id;
  const username = meData?.user?.global_name || meData?.user?.username;
  const avatar = meData?.user?.avatar;

  const currentRole = useMemo(
    () => guilds.find((guild) => guild.id === guildId)?.role,
    [guilds, guildId]
  );

  const uploadNick = useMemo(
    () => guilds.find((guild) => guild.id === guildId)?.nick || username,
    [guilds, guildId, username]
  );

  const { data: guildData } = useQuery<GuildDetail>({
    queryKey: ["guild", guildId],
    queryFn: () => getGuildById(guildId),
    enabled: !!guildId && isLoggedIn && isMember,
    staleTime: STALE_TIME.SECONDS_30,
  });

  // 업로드 권한: 업로더 이상이거나, 길드가 전체 업로드 허용(allowAllUploads)인 경우
  const canUploadReplay =
    hasMinRole(currentRole, "userUploader") || guildData?.allowAllUploads === true;

  // 백엔드 requireAdmin은 길드와 무관하게 활성 역할 중 하나라도 adminNormal 이상이면 통과시킨다.
  const isSiteAdmin = (guildsData ?? []).some((guild) => hasMinRole(guild.role, "adminNormal"));

  // useGuildContext로 guildId를 직접 읽는 컴포넌트도 같은 길드를 보도록 맞춘다
  useEffect(() => {
    // 확인에 실패한 동안 바꾸면, 다시 확인된 뒤에도 원래 고른 클랜으로 돌아가지 못한다.
    if (isAuthError) return;
    if (!isLoadingGuilds && guildId !== selectedGuildId) {
      replaceStaleGuildId(selectedGuildId, guildId);
    }
  }, [isAuthError, isLoadingGuilds, guildId, selectedGuildId, replaceStaleGuildId]);

  return {
    guildId,
    guilds,
    isLoggedIn,
    isAuthPending,
    isAuthError,
    retryAuth,
    isMember,
    hasOwnGuild,
    memberGuildId: isMember ? guildId : "",
    userId,
    username,
    uploadNick,
    avatar,
    currentRole,
    canUploadReplay,
    isSiteAdmin,
    handleGuildChange: setGuildId,
    isLoadingGuilds,
  };
};

export default useGuildManagement;
