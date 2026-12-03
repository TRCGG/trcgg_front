import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CompetitionPosition, CompetitionSubPosition } from "@/data/types/competition";
import {
  MyProfile,
  RiotAccountLookup,
  RiotLinkChallenge,
  RiotLinkPositions,
  RiotLinkView,
} from "@/data/types/me";
import { createRiotLinkChallenge, lookupRiotAccount, verifyRiotLink } from "@/services/me";
import { toApiError } from "@/services/apiError";
import { MY_PROFILE_KEY } from "@/hooks/me/useMyProfile";
import {
  PositionDraft,
  pickMainPosition,
  toggleSubPosition,
} from "@/features/mypage/positionRules";
import {
  ACCOUNT_NOT_FOUND,
  isAlreadyLinked,
  isIconMismatch,
  riotLinkErrorMessage,
} from "@/features/mypage/riotLink/riotLinkErrors";

export type RiotLinkStep =
  | { kind: "find"; fieldError: string | null; error: string | null }
  | { kind: "confirm"; account: RiotAccountLookup }
  | { kind: "position"; account: RiotAccountLookup; error: string | null }
  | { kind: "alreadyLinked"; account: RiotAccountLookup }
  | {
      kind: "verify";
      account: RiotAccountLookup;
      challenge: RiotLinkChallenge;
      notMatched: boolean;
      error: string | null;
    }
  | { kind: "done"; link: RiotLinkView }
  | { kind: "expired"; account: RiotAccountLookup };

export const DEFAULT_RIOT_TAG = "KR1";

const FIND: RiotLinkStep = { kind: "find", fieldError: null, error: null };

const toDraft = (current: RiotLinkPositions | null): PositionDraft =>
  current
    ? { mainPosition: current.mainPosition, subPositions: current.subPositions }
    : { mainPosition: null, subPositions: [] };

/** 라이엇 연동 화면의 단계 이동: 계정 찾기 → 포지션 → 아이콘 인증 */
const useRiotLinkFlow = (current: RiotLinkView | null) => {
  const queryClient = useQueryClient();
  const [riotName, setRiotName] = useState("");
  const [riotTag, setRiotTag] = useState("");
  const [draft, setDraft] = useState<PositionDraft>(() => toDraft(current));
  const [step, setStep] = useState<RiotLinkStep>(FIND);

  const lookup = useMutation({ mutationFn: lookupRiotAccount });
  const challenge = useMutation({ mutationFn: createRiotLinkChallenge });
  const verify = useMutation({ mutationFn: verifyRiotLink });

  const trimmedName = riotName.trim();
  // 한국 서버 계정 대부분이 KR1이라 태그를 비우면 KR1로 찾는다.
  const trimmedTag = riotTag.trim().replace(/^#/, "") || DEFAULT_RIOT_TAG;
  const canFind = trimmedName.length > 0 && !lookup.isPending;

  const find = () => {
    if (!canFind) return;
    lookup.mutate(
      { riotName: trimmedName, riotTag: trimmedTag },
      {
        onSuccess: (account) => setStep({ kind: "confirm", account }),
        onError: (error) =>
          setStep(
            toApiError(error).status === 404
              ? { kind: "find", fieldError: ACCOUNT_NOT_FOUND, error: null }
              : { kind: "find", fieldError: null, error: riotLinkErrorMessage(error) }
          ),
      }
    );
  };

  const editName = (value: string) => {
    setRiotName(value);
    if (step.kind === "find" && step.fieldError) setStep(FIND);
  };

  const editTag = (value: string) => {
    setRiotTag(value);
    if (step.kind === "find" && step.fieldError) setStep(FIND);
  };

  const startChallenge = (account: RiotAccountLookup) => {
    const { mainPosition, subPositions } = draft;
    if (!mainPosition || challenge.isPending) return;
    challenge.mutate(
      { riotName: account.riotName, riotTag: account.riotTag, mainPosition, subPositions },
      {
        onSuccess: (result) =>
          setStep({ kind: "verify", account, challenge: result, notMatched: false, error: null }),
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

  const confirmIcon = () => {
    if (step.kind !== "verify" || verify.isPending) return;
    const pending = step;
    verify.mutate(undefined, {
      onSuccess: (link) => {
        queryClient.setQueryData<MyProfile>(MY_PROFILE_KEY, (prev) =>
          prev ? { ...prev, riotLink: link } : prev
        );
        // 연동 계정이 바뀌면 부캐 목록도 바뀐다.
        queryClient.invalidateQueries({ queryKey: MY_PROFILE_KEY });
        setStep({ kind: "done", link });
      },
      onError: (error) => {
        if (isIconMismatch(error)) {
          setStep({ ...pending, notMatched: true, error: null });
        } else if (isAlreadyLinked(error)) {
          setStep({ kind: "alreadyLinked", account: pending.account });
        } else if (toApiError(error).status === 404) {
          setStep({ kind: "expired", account: pending.account });
        } else {
          setStep({ ...pending, error: riotLinkErrorMessage(error) });
        }
      },
    });
  };

  const expire = () => {
    if (step.kind === "verify") setStep({ kind: "expired", account: step.account });
  };

  return {
    step,
    riotName,
    riotTag,
    draft,
    canFind,
    isFinding: lookup.isPending,
    isStarting: challenge.isPending,
    isVerifying: verify.isPending,
    isRelink: current !== null,
    editName,
    editTag,
    find,
    backToFind: () => setStep(FIND),
    toPosition: (account: RiotAccountLookup) => setStep({ kind: "position", account, error: null }),
    pickMain: (position: CompetitionPosition) =>
      setDraft((prev) => pickMainPosition(prev, position)),
    toggleSub: (position: CompetitionSubPosition) =>
      setDraft((prev) => toggleSubPosition(prev, position)),
    startChallenge,
    confirmIcon,
    expire,
  };
};

export type RiotLinkFlow = ReturnType<typeof useRiotLinkFlow>;

export default useRiotLinkFlow;
