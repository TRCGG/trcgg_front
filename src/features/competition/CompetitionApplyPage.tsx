"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import usePathParams from "@/hooks/navigation/usePathParams";
import parsePositiveInt from "@/utils/parsePositiveInt";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ApplyFormSkeleton } from "@/features/competition/CompetitionSkeletons";
import AuthCheckError from "@/components/ui/AuthCheckError";
import LoadErrorCard from "@/components/ui/LoadErrorCard";
import { isApiError } from "@/services/apiError";
import LoginRequired from "@/components/ui/LoginRequired";
import TextCard from "@/components/ui/TextCard";
import usePageHeader from "@/hooks/common/usePageHeader";
import useLeaveWarning, { confirmLeave } from "@/hooks/common/useLeaveWarning";
import useExpiryDraft from "@/hooks/auth/useExpiryDraft";
import useCompetitionDetail from "@/hooks/competition/useCompetitionDetail";
import useChampions from "@/hooks/competition/useChampions";
import useMostChampions from "@/hooks/competition/useMostChampions";
import {
  COMPETITION_POSITIONS,
  CompetitionApplicationItem,
  CompetitionPosition,
  CompetitionSubPosition,
  PracticeLevel,
} from "@/data/types/competition";
import {
  applyToCompetition,
  cancelMyApplication,
  getMyApplication,
  updateMyApplication,
} from "@/services/competition";
import DangerConfirmDialog from "@/features/competition/DangerConfirmDialog";
import ChampionPicker from "@/features/competition/ChampionPicker";
import {
  PRACTICE_LEVEL_OPTIONS,
  applicationStatusHint,
  getApplicationStatusMeta,
  positionLabel,
} from "@/features/competition/competitionMeta";
import { competitionErrorMessage } from "@/features/competition/competitionErrors";
import useMyProfile from "@/hooks/me/useMyProfile";
import useInvalidateCompetitions from "@/hooks/competition/useInvalidateCompetitions";
import { PositionDraft } from "@/features/mypage/positionRules";
import { RIOT_LINK_PATH } from "@/features/mypage/riotLink/riotLinkPath";
import { track } from "@/utils/analytics";
import { STALE_TIME } from "@/constants/staleTime";

const COMMENT_MAX = 100;
const TIME_MAX = 128;
/** 백엔드 zod: 부포지션은 주포지션을 뺀 4개까지. */
const SUB_MAX = COMPETITION_POSITIONS.length - 1;

const Pill = ({
  active,
  disabled,
  onClick,
  children,
  className = "",
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`rounded-lg border text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
      active
        ? "border-blueText bg-blueText/10 text-primary1"
        : "border-surface-chipBorder bg-surface-chip text-primary2 hover:text-primary1"
    } ${className}`}
  >
    {children}
  </button>
);

const Field = ({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) => (
  <div className="flex flex-col gap-1.5">
    <span className="text-xs text-primary2">
      {label} {required && <span className="text-redText">*</span>}
      {hint && <span className="text-primary3"> {hint}</span>}
    </span>
    {children}
  </div>
);

interface ApplyBlockedProps {
  title: string;
  description: string;
  linkLabel: string;
}

const ApplyBlocked = ({ title, description, linkLabel }: ApplyBlockedProps) => (
  <div className="flex flex-col items-center gap-4 rounded-xl border border-surface-cardBorder bg-surface-card px-4 py-10 text-center">
    <div>
      <h2 className="break-all text-[17px] font-bold text-surface-heading">{title}</h2>
      <p className="mt-1.5 break-keep text-[13px] leading-relaxed text-surface-muted">
        {description}
      </p>
    </div>
    <Link
      href={RIOT_LINK_PATH}
      className="inline-flex h-10 items-center rounded-lg bg-surface-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-surface-accentHover"
    >
      {linkLabel}
    </Link>
  </div>
);

interface ApplyDraft {
  /** null이면 아직 직접 고르지 않은 것이라 연동 계정의 값을 보여 준다. */
  pickedPositions: PositionDraft | null;
  pickedChampions: string[] | null;
  availableTime: string;
  captainAvailable: boolean | null;
  practiceLevel: PracticeLevel | null;
  comment: string;
}

const draftOf = (application: CompetitionApplicationItem | null): ApplyDraft => ({
  pickedPositions: application && {
    mainPosition: application.mainPosition,
    subPositions: application.subPositions,
  },
  pickedChampions: application && application.champions.map((champion) => champion.champNameEng),
  availableTime: application?.availableTime ?? "",
  captainAvailable: application?.captainAvailable ?? null,
  practiceLevel: application?.practiceLevel ?? null,
  comment: application?.comment ?? "",
});

const CompetitionApplyPage = () => {
  const router = useRouter();
  const { params } = usePathParams("/competitions/[competitionId]");
  const validId = parsePositiveInt(params.competitionId);

  const [pickedPositions, setPickedPositions] = useState<PositionDraft | null>(null);
  // 신청 API는 champNameEng(영문명)을 받는다. 내부 id를 보내면 400 champion-not-found.
  const [pickedChampions, setPickedChampions] = useState<string[] | null>(null);
  const [availableTime, setAvailableTime] = useState("");
  const [captainAvailable, setCaptainAvailable] = useState<boolean | null>(null);
  const [practiceLevel, setPracticeLevel] = useState<PracticeLevel | null>(null);
  const [comment, setComment] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  const invalidateCompetitions = useInvalidateCompetitions();
  const {
    memberGuildId: guildId,
    isMember,
    hasOwnGuild,
    isLoggedIn,
    isAuthPending,
    isAuthError,
    isLoadingGuilds,
  } = usePageHeader();

  const {
    competition,
    isLoadFailed: isDetailFailed,
    refetch: refetchDetail,
  } = useCompetitionDetail(guildId, validId);
  const { champions } = useChampions(!!guildId);

  const {
    data: myApplicationRes,
    isLoading: isLoadingMine,
    error: mineError,
    refetch: refetchMine,
  } = useQuery<CompetitionApplicationItem | null>({
    queryKey: ["myCompetitionApplication", guildId, validId],
    queryFn: () => getMyApplication(guildId, validId as number),
    enabled: !!guildId && validId !== null,
    staleTime: STALE_TIME.SECONDS_15,
  });
  const mine = myApplicationRes ?? null;
  const isEditing = mine !== null;

  const fillForm = (draft: ApplyDraft) => {
    setPickedPositions(draft.pickedPositions);
    setPickedChampions(draft.pickedChampions);
    setAvailableTime(draft.availableTime);
    setCaptainAvailable(draft.captainAvailable);
    setPracticeLevel(draft.practiceLevel);
    setComment(draft.comment);
  };

  // 기존 신청서를 폼에 채운다. 사용자가 편집을 시작한 뒤 덮어쓰지 않도록 id가 바뀔 때만 동작한다.
  useEffect(() => {
    if (mine) fillForm(draftOf(mine));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mine?.id]);

  const values: ApplyDraft = {
    pickedPositions,
    pickedChampions,
    availableTime,
    captainAvailable,
    practiceLevel,
    comment,
  };
  const isLoaded = myApplicationRes !== undefined;
  const isDirty = isLoaded && JSON.stringify(values) !== JSON.stringify(draftOf(mine));

  const isFirstApply = myApplicationRes === null;
  const {
    data: profile,
    isLoading: isLoadingProfile,
    refetch: refetchProfile,
  } = useMyProfile(isMember && isFirstApply);
  const riotLink = profile?.riotLink ?? null;

  // state에 복사해 두면 다른 탭에서 연동을 바꿨을 때 이전 계정의 값이 남는다.
  const autofillLink = isFirstApply ? riotLink : null;
  const mostChampions = useMostChampions(guildId, autofillLink);
  const positions = pickedPositions ?? autofillLink;
  const mainPosition = positions?.mainPosition ?? null;
  const subPositions = positions?.subPositions ?? [];
  const championNames = pickedChampions ?? mostChampions;

  // 신청은 인증한 본인 계정으로만 받는다. 이미 낸 신청서는 그때 낸 계정을 그대로 보여 준다.
  const account = mine
    ? { playerCode: mine.playerCode, riotId: `${mine.riotName}#${mine.riotNameTag}` }
    : riotLink && {
        playerCode: riotLink.playerCode,
        riotId: `${riotLink.riotName}#${riotLink.riotTag}`,
      };

  const toggleSub = (position: CompetitionSubPosition) => {
    const nextSubPositions = (): CompetitionSubPosition[] => {
      if (subPositions.includes(position)) return subPositions.filter((item) => item !== position);
      // 전체 가능은 다른 선택과 함께 둘 이유가 없다.
      if (position === "ALL") return ["ALL"];
      const withoutAll = subPositions.filter((item) => item !== "ALL");
      if (withoutAll.length >= SUB_MAX) return withoutAll;
      return [...withoutAll, position];
    };
    setPickedPositions({ mainPosition, subPositions: nextSubPositions() });
  };

  const pickMain = (position: CompetitionPosition) => {
    setPickedPositions({
      mainPosition: position,
      subPositions: subPositions.filter((item) => item !== position),
    });
  };

  const canSubmit =
    !!account?.playerCode &&
    mainPosition !== null &&
    captainAvailable !== null &&
    practiceLevel !== null;

  const submitMutation = useMutation({
    mutationFn: () => {
      const payload = {
        mainPosition: mainPosition as CompetitionPosition,
        subPositions,
        champions: championNames,
        availableTime: availableTime.trim() || null,
        captainAvailable: captainAvailable as boolean,
        practiceLevel: practiceLevel as PracticeLevel,
        comment: comment.trim() || null,
      };
      return isEditing
        ? updateMyApplication(guildId, validId as number, payload)
        : applyToCompetition(guildId, validId as number, {
            ...payload,
            playerCode: account?.playerCode as string,
          });
    },
    onSuccess: async () => {
      if (!isEditing) track("competition_applied");
      setErrorMsg(null);
      await invalidateCompetitions();
      router.push("/competitions");
    },
    onError: (err) => setErrorMsg(competitionErrorMessage(err)),
  });

  const cancelMutation = useMutation({
    mutationFn: () => cancelMyApplication(guildId, validId as number),
    onSuccess: async () => {
      setErrorMsg(null);
      await invalidateCompetitions();
      router.push("/competitions");
    },
    onError: (err) => {
      setIsCancelOpen(false);
      setErrorMsg(competitionErrorMessage(err));
    },
  });

  const isDone = submitMutation.isSuccess || cancelMutation.isSuccess;
  useLeaveWarning(isDirty && isLoggedIn && !isDone);
  useExpiryDraft({
    name: `competition-apply:${validId}`,
    values,
    isDirty,
    isReady: isLoaded,
    onRestore: fillForm,
  });

  // 백엔드 updateMyApplication·deleteMyApplication에 assertRecruiting이 걸려 있어
  // 모집중이 아닌 대회에서는 수정·취소가 409다. 폼을 읽기 전용으로 둔다.
  const readOnly = !!competition && competition.status !== "RECRUITING";
  const busy = submitMutation.isPending || cancelMutation.isPending;
  const inputsLocked = busy || readOnly;
  const submitLabel = (() => {
    if (submitMutation.isPending) return "저장 중...";
    return isEditing ? "신청서 수정 저장" : "참가 신청";
  })();

  const renderForm = () => (
    <div className="flex flex-col items-start gap-3.5 lg:flex-row">
      <div className="flex w-full min-w-0 flex-col gap-[18px] rounded-xl border border-surface-cardBorder bg-surface-card p-5">
        <Field label="신청자 롤 아이디" required>
          <div className="flex h-[38px] items-center gap-2 rounded-lg border border-surface-chipBorder bg-surface-chip px-3">
            <span className="min-w-0 truncate text-sm text-primary1">{account?.riotId}</span>
            {!isEditing && (
              <Link
                href={RIOT_LINK_PATH}
                className="ml-auto shrink-0 text-xs text-blueText hover:text-primary1"
              >
                연동 변경
              </Link>
            )}
          </div>
          {isEditing && !readOnly && (
            <p className="text-[11px] leading-relaxed text-primary3">
              계정을 바꾸려면 신청을 취소한 뒤 다시 신청해주세요.
            </p>
          )}
        </Field>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Field label="주 포지션" required>
            <div className="flex gap-1.5">
              {COMPETITION_POSITIONS.map((position) => (
                <Pill
                  key={position}
                  active={mainPosition === position}
                  onClick={() => pickMain(position)}
                  disabled={inputsLocked}
                  className="flex-1 py-2 text-center text-xs"
                >
                  {positionLabel(position)}
                </Pill>
              ))}
            </div>
          </Field>
          <Field label="부 포지션" hint="복수 선택 가능">
            <div className="flex gap-1.5">
              {(["ALL", ...COMPETITION_POSITIONS] as CompetitionSubPosition[]).map((position) => (
                <Pill
                  key={position}
                  active={subPositions.includes(position)}
                  onClick={() => toggleSub(position)}
                  disabled={inputsLocked || position === mainPosition}
                  className="flex-1 py-2 text-center text-xs"
                >
                  {position === "ALL" ? "전체" : positionLabel(position as CompetitionPosition)}
                </Pill>
              ))}
            </div>
          </Field>
        </div>

        <Field label={`주 챔피언 ${championNames.length}/3`} hint="선택">
          <ChampionPicker
            champions={champions}
            value={championNames}
            onChange={setPickedChampions}
            disabled={inputsLocked}
          />
        </Field>

        <Field label="가능 시간대">
          <input
            value={availableTime}
            onChange={(e) => setAvailableTime(e.target.value.slice(0, TIME_MAX))}
            aria-label="가능 시간대"
            placeholder="예: 평일 8~12시, 주말 프리 / 화요일만 불가"
            disabled={inputsLocked}
            className="h-[38px] rounded-lg border border-surface-chipBorder bg-surface-field px-3 text-base text-primary1 outline-none md:text-[13px] focus:border-blueText2"
          />
        </Field>

        <Field label="팀장 가능 여부" required>
          <div className="flex gap-2">
            {[
              { value: true, label: "가능" },
              { value: false, label: "불가" },
            ].map((option) => (
              <Pill
                key={option.label}
                active={captainAvailable === option.value}
                onClick={() => setCaptainAvailable(option.value)}
                disabled={inputsLocked}
                className="px-6 py-2"
              >
                {option.label}
              </Pill>
            ))}
          </div>
        </Field>

        <Field label="연습 희망 정도" required>
          <div className="flex flex-wrap gap-2">
            {PRACTICE_LEVEL_OPTIONS.map((option) => (
              <Pill
                key={option.value}
                active={practiceLevel === option.value}
                onClick={() => setPracticeLevel(option.value)}
                disabled={inputsLocked}
                className="whitespace-nowrap px-4 py-2"
              >
                {option.label}
              </Pill>
            ))}
          </div>
        </Field>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="text-xs text-primary2">각오 한 마디</span>
            <span
              className={`ml-auto text-[11px] ${
                comment.length >= COMMENT_MAX ? "text-yellow" : "text-primary3"
              }`}
            >
              {comment.length} / {COMMENT_MAX}
            </span>
          </div>
          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value.slice(0, COMMENT_MAX))}
            aria-label="각오 한 마디"
            placeholder="현황판과 팀 편성 화면에 함께 표시됩니다 (최대 100자)"
            disabled={inputsLocked}
            className="resize-none rounded-lg border border-surface-chipBorder bg-surface-field px-3 py-2.5 text-base text-primary1 outline-none md:text-[13px] focus:border-blueText2"
          />
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-redLighten bg-redDarken px-3.5 py-3 text-sm text-redText">
            {errorMsg}
          </div>
        )}

        {readOnly && (
          <div className="rounded-lg border border-surface-chipBorder bg-surface-chip px-3.5 py-3 text-xs leading-relaxed text-primary2">
            참가 신청이 마감되어 신청서를 수정하거나 취소할 수 없습니다. 내용 변경이 필요하면
            운영진에게 문의해주세요.
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => confirmLeave() && router.push("/competitions")}
            className="h-10 rounded-lg border border-surface-chipBorder bg-surface-chip px-4 text-sm text-primary2"
          >
            돌아가기
          </button>
          {isEditing && !readOnly && (
            <button
              type="button"
              onClick={() => setIsCancelOpen(true)}
              disabled={inputsLocked}
              className="ml-auto h-10 rounded-lg border border-redLighten bg-surface-chip px-4 text-sm text-redText disabled:opacity-40"
            >
              신청 취소
            </button>
          )}
          {!readOnly && (
            <button
              type="button"
              onClick={() => submitMutation.mutate()}
              disabled={!canSubmit || inputsLocked}
              className={`h-10 rounded-lg bg-surface-accent hover:bg-surface-accentHover px-5 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                isEditing ? "" : "ml-auto"
              }`}
            >
              {submitLabel}
            </button>
          )}
        </div>
      </div>

      <div className="flex w-full shrink-0 flex-col gap-3 lg:w-[300px]">
        <div className="flex flex-col gap-3 rounded-xl border border-surface-cardBorder bg-surface-card p-4">
          <h2 className="text-[13px] font-semibold text-primary1">신청 현황</h2>
          <div className="flex items-end gap-1.5">
            <span className="text-[28px] font-semibold leading-none text-blueText">
              {competition?.applicationCount ?? 0}
            </span>
            <span className="text-[13px] text-primary2">명 신청</span>
          </div>
        </div>
        <div className="flex flex-col gap-2 rounded-xl border border-surface-cardBorder bg-surface-card p-4">
          <div className="flex items-center gap-2">
            <h2 className="text-[13px] font-semibold text-primary1">내 신청서</h2>
            {mine ? (
              <span
                className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                  getApplicationStatusMeta(mine.status).textClass
                } ${getApplicationStatusMeta(mine.status).bgClass}`}
              >
                {getApplicationStatusMeta(mine.status).label}
              </span>
            ) : (
              <span className="rounded-lg bg-surface-tableHead px-2 py-0.5 text-[11px] font-semibold text-primary2">
                미신청
              </span>
            )}
          </div>
          <p className="text-xs leading-relaxed text-primary2">
            {mine
              ? applicationStatusHint(mine.status)
              : "아직 신청하지 않았습니다. 폼을 채워 신청하면 운영진 승인 후 로스터에 편성됩니다."}
          </p>
        </div>
      </div>
    </div>
  );

  const renderBody = () => {
    if (isAuthPending || isLoadingGuilds) return <ApplyFormSkeleton />;
    if (isAuthError) return <AuthCheckError />;
    if (!isLoggedIn) return <LoginRequired />;
    if (!hasOwnGuild) return <TextCard text="소속된 클랜이 없습니다" />;
    if (!isMember) return <TextCard text="소속된 클랜에서만 이용할 수 있습니다" />;
    if (validId === null) return <TextCard text="잘못된 대회 주소입니다" />;
    if (isLoadingMine) return <ApplyFormSkeleton />;
    if (competition && competition.status === "CLOSED")
      return <TextCard text="종료된 대회입니다" />;
    if (competition && competition.status === "IN_PROGRESS" && !mine)
      return <TextCard text="참가 신청이 마감된 대회입니다" />;
    if (isApiError(mineError) && mineError.errorType === "competition-not-found")
      return <TextCard text="대회를 찾을 수 없습니다" />;
    if (myApplicationRes === undefined || isDetailFailed) {
      const retry = () => {
        if (myApplicationRes === undefined) refetchMine();
        if (isDetailFailed) refetchDetail();
      };
      return <LoadErrorCard message="신청 정보를 불러오지 못했습니다." onRetry={retry} />;
    }
    if (isFirstApply) {
      if (isLoadingProfile) return <ApplyFormSkeleton />;
      if (!profile)
        return <LoadErrorCard message="프로필을 불러오지 못했습니다." onRetry={refetchProfile} />;
      if (!riotLink)
        return (
          <ApplyBlocked
            title="라이엇 계정을 연동해야 신청할 수 있어요"
            description="연동하면 롤 아이디와 포지션, 주 챔피언이 신청서에 자동으로 채워져요."
            linkLabel="라이엇 계정 연동하기"
          />
        );
      if (!riotLink.playerCode)
        return (
          <ApplyBlocked
            title={`${riotLink.riotName}#${riotLink.riotTag}`}
            description="이 계정은 아직 내전 기록이 없어 신청할 수 없어요. 내전 리플이 한 번 올라오면 신청할 수 있어요."
            linkLabel="다른 계정으로 연동 변경"
          />
        );
    }
    return renderForm();
  };

  return (
    <div className="mx-auto w-full md:max-w-[1080px]">
      <main className="mb-10 mt-7 flex flex-col gap-4 px-4 md:px-0">
        <Link
          href="/competitions"
          className="self-start text-[13px] text-primary2 hover:text-primary1"
        >
          ← 대회 목록
        </Link>
        <div>
          <h1 className="break-words text-[26px] font-semibold tracking-[-0.4px] text-surface-heading">
            {competition ? `${competition.name} · ` : ""}참가 신청
          </h1>
          <p className="mt-2 text-sm leading-[1.6] text-surface-muted">
            {competition?.approvalRequired === false
              ? "승인 없이 즉시 확정되는 대회입니다."
              : "운영진 승인 후 로스터에 편성됩니다."}
          </p>
        </div>
        {renderBody()}
      </main>
      <DangerConfirmDialog
        label="신청 취소"
        title="참가 신청을 취소할까요?"
        description="작성한 신청서가 삭제되고 되돌릴 수 없습니다. 다시 참가하려면 모집 중에 새로 신청해야 합니다."
        confirmLabel="신청 취소"
        pendingLabel="취소 중..."
        isOpen={isCancelOpen}
        isPending={cancelMutation.isPending}
        onClose={() => setIsCancelOpen(false)}
        onConfirm={() => cancelMutation.mutate()}
      />
    </div>
  );
};

export default CompetitionApplyPage;
