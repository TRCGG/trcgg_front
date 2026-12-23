import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CompetitionPosition, CompetitionSubPosition } from "@/data/types/competition";
import {
  MyProfile,
  RiotAccountLookup,
  RiotIdInput,
  RiotLinkChallenge,
  RiotLinkPositions,
  RiotLinkView,
} from "@/data/types/me";
import { createRiotLinkChallenge, getMyProfile, lookupRiotAccount } from "@/services/me";
import { toApiError } from "@/services/apiError";
import useMyProfile, { MY_PROFILE_KEY } from "@/hooks/me/useMyProfile";
import {
  PositionDraft,
  pickMainPosition,
  toggleSubPosition,
} from "@/features/mypage/positionRules";
import {
  ACCOUNT_NOT_FOUND,
  isAlreadyLinked,
  riotLinkErrorMessage,
} from "@/features/mypage/riotLink/riotLinkErrors";

/** 이어 하기는 계정 찾기를 거치지 않아 프로필 아이콘을 모른다. */
type RiotLinkAccount = RiotIdInput & { profileIconId: number | null };

export type RiotLinkStep =
  | { kind: "find"; fieldError: string | null; error: string | null }
  | { kind: "confirm"; account: RiotAccountLookup }
  | { kind: "position"; account: RiotLinkAccount; error: string | null }
  | { kind: "alreadyLinked"; account: RiotLinkAccount }
  | { kind: "verify"; account: RiotLinkAccount; challenge: RiotLinkChallenge }
  | { kind: "done"; link: RiotLinkView }
  | { kind: "expired"; account: RiotLinkAccount };

export const DEFAULT_RIOT_TAG = "KR1";

const FIND: RiotLinkStep = { kind: "find", fieldError: null, error: null };

const toDraft = (current: RiotLinkPositions | null): PositionDraft =>
  current
    ? { mainPosition: current.mainPosition, subPositions: current.subPositions }
    : { mainPosition: null, subPositions: [] };

// challenge를 다시 부르면 아이콘이 새로 바뀌므로, 진행 중인 인증이 있으면 그 화면부터 이어 간다.
const initialStep = (pending: RiotLinkChallenge | null): RiotLinkStep =>
  pending
    ? {
        kind: "verify",
        account: { riotName: pending.riotName, riotTag: pending.riotTag, profileIconId: null },
        challenge: pending,
      }
    : FIND;

// 라이엇 ID는 대소문자를 가리지 않는다.
const sameRiotId = (a: RiotIdInput, b: RiotIdInput) =>
  a.riotName.toLowerCase() === b.riotName.toLowerCase() &&
  a.riotTag.toLowerCase() === b.riotTag.toLowerCase();

const splitRiotId = (text: string): RiotIdInput | null => {
  const [name, tag, ...rest] = text.split("#").map((part) => part.trim());
  return name && tag && rest.length === 0 ? { riotName: name, riotTag: tag } : null;
};

// 같은 계정을 다시 인증할 수도 있어, 이름이 같아도 인증 시각이 바뀌어야 이번 인증으로 연동된 것이다.
const linkedByThisChallenge = (
  link: RiotLinkView | null,
  account: RiotIdInput,
  verifiedDateBefore: string | null
) =>
  link &&
  link.verifiedDate !== verifiedDateBefore &&
  link.riotName === account.riotName &&
  link.riotTag === account.riotTag
    ? link
    : null;

// 연동은 백엔드가 1분마다 아이콘을 확인해 마치므로, 인증 화면은 프로필을 다시 받아 그 결과를 따라간다.
const SERVER_CHECK_MS = 15_000;

/** 라이엇 연동 화면의 단계 이동: 계정 찾기 → 포지션 → 아이콘 인증 */
const useRiotLinkFlow = (
  current: RiotLinkView | null,
  pendingChallenge: RiotLinkChallenge | null
) => {
  const queryClient = useQueryClient();
  const [riotName, setRiotName] = useState("");
  const [riotTag, setRiotTag] = useState("");
  const [draft, setDraft] = useState<PositionDraft>(() => toDraft(current));
  const [step, setStep] = useState<RiotLinkStep>(() => initialStep(pendingChallenge));
  const [hasPickedPositions, setHasPickedPositions] = useState(false);
  const [verifiedDateBefore] = useState(current?.verifiedDate ?? null);
  const { data: polledProfile } = useMyProfile(
    true,
    step.kind === "verify" ? SERVER_CHECK_MS : false
  );

  const lookup = useMutation({ mutationFn: lookupRiotAccount });
  const challenge = useMutation({ mutationFn: createRiotLinkChallenge });

  // 이름 칸에 "이름#"까지만 치고 태그는 태그 칸에 넣는 경우가 있다.
  const trimmedName = riotName.replace(/#\s*$/, "").trim();
  // 한국 서버 계정 대부분이 KR1이라 태그를 비우면 KR1로 찾는다.
  const trimmedTag = riotTag.trim().replace(/^#/, "") || DEFAULT_RIOT_TAG;
  const canFind = trimmedName.length > 0 && !lookup.isPending;

  const find = () => {
    if (!canFind) return;
    const typedInName = splitRiotId(riotName);
    if (typedInName) {
      setRiotName(typedInName.riotName);
      setRiotTag(typedInName.riotTag);
    }
    lookup.mutate(typedInName ?? { riotName: trimmedName, riotTag: trimmedTag }, {
      onSuccess: (account) => setStep({ kind: "confirm", account }),
      onError: (error) =>
        setStep(
          toApiError(error).status === 404
            ? { kind: "find", fieldError: ACCOUNT_NOT_FOUND, error: null }
            : { kind: "find", fieldError: null, error: riotLinkErrorMessage(error) }
        ),
    });
  };

  const editName = (value: string) => {
    setRiotName(value);
    if (step.kind === "find" && step.fieldError) setStep(FIND);
  };

  const editTag = (value: string) => {
    setRiotTag(value);
    if (step.kind === "find" && step.fieldError) setStep(FIND);
  };

  /** "이름#태그"면 두 칸으로 나눠 채우고 true를 돌려준다. */
  const fillRiotId = (text: string) => {
    const riotId = splitRiotId(text);
    if (!riotId) return false;
    editName(riotId.riotName);
    editTag(riotId.riotTag);
    return true;
  };

  const startChallenge = (account: RiotLinkAccount) => {
    const { mainPosition, subPositions } = draft;
    if (!mainPosition || challenge.isPending) return;
    challenge.mutate(
      { riotName: account.riotName, riotTag: account.riotTag, mainPosition, subPositions },
      {
        onSuccess: (result) => {
          // 마이페이지에 다녀와도 캐시된 프로필로 이어 하기가 되게 한다.
          queryClient.setQueryData<MyProfile>(MY_PROFILE_KEY, (prev) =>
            prev ? { ...prev, pendingRiotLink: result } : prev
          );
          setStep({ kind: "verify", account, challenge: result });
        },
        onError: (error) => {
          if (isAlreadyLinked(error)) {
            setStep({ kind: "alreadyLinked", account });
            return;
          }
          if (toApiError(error).status === 404) {
            setStep({ kind: "find", fieldError: ACCOUNT_NOT_FOUND, error: null });
            return;
          }
          setStep({ kind: "position", account, error: riotLinkErrorMessage(error) });
        },
      }
    );
  };

  const toPosition = (account: RiotLinkAccount) => {
    setHasPickedPositions(true);
    setStep({ kind: "position", account, error: null });
  };

  // 이어 하기로 들어오면 서버에 보냈던 포지션을 알 수 없어 다시 고르게 한다.
  const restart = (account: RiotLinkAccount) =>
    hasPickedPositions ? startChallenge(account) : toPosition(account);

  useEffect(() => {
    if (step.kind !== "verify" || !polledProfile) return;
    const link = linkedByThisChallenge(polledProfile.riotLink, step.account, verifiedDateBefore);
    if (link) setStep({ kind: "done", link });
  }, [polledProfile, step, verifiedDateBefore]);

  // 만료 직전에 백엔드가 연동을 마쳤을 수 있어, 프로필을 다시 받아 보고 결과 화면을 고른다.
  const settleWithoutChallenge = (account: RiotLinkAccount) => {
    const toExpired: RiotLinkStep = { kind: "expired", account };
    const settle = (next: RiotLinkStep) =>
      setStep((prev) => (prev.kind === "verify" ? next : prev));
    queryClient
      .fetchQuery({ queryKey: MY_PROFILE_KEY, queryFn: getMyProfile, staleTime: 0 })
      .then((profile) => {
        const link = linkedByThisChallenge(profile.riotLink, account, verifiedDateBefore);
        settle(link ? { kind: "done", link } : toExpired);
      })
      .catch(() => settle(toExpired));
  };

  const expire = () => {
    if (step.kind === "verify") settleWithoutChallenge(step.account);
  };

  return {
    step,
    riotName,
    riotTag,
    draft,
    canFind,
    isFinding: lookup.isPending,
    isStarting: challenge.isPending,
    isRelink: current !== null,
    isCurrentAccount: (account: RiotIdInput) => current !== null && sameRiotId(current, account),
    editName,
    editTag,
    fillRiotId,
    find,
    backToFind: () => setStep(FIND),
    toPosition,
    pickMain: (position: CompetitionPosition) =>
      setDraft((prev) => pickMainPosition(prev, position)),
    toggleSub: (position: CompetitionSubPosition) =>
      setDraft((prev) => toggleSubPosition(prev, position)),
    startChallenge,
    restart,
    expire,
  };
};

export type RiotLinkFlow = ReturnType<typeof useRiotLinkFlow>;

export default useRiotLinkFlow;
