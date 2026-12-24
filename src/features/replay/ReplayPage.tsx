"use client";

import React, { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import AuthCheckError from "@/components/ui/AuthCheckError";
import SkeletonBar from "@/components/ui/SkeletonBar";
import Toast from "@/components/ui/Toast";
import usePageHeader from "@/hooks/common/usePageHeader";
import useLeaveWarning, { UPLOADING_MESSAGE } from "@/hooks/common/useLeaveWarning";
import useToastMessage from "@/hooks/common/useToastMessage";
import { isApiError } from "@/services/apiError";
import { uploadReplays, getReplayList, deleteReplay } from "@/services/replay";
import { hasMinRole } from "@/data/types/guildMember";
import {
  ReplayLog,
  ReplayUploadData,
  ReplayUploadFailed,
  ReplayUploadSuccess,
} from "@/data/types/replay";
import { sliceRoflForUpload } from "@/utils/rofl";
import { track } from "@/utils/analytics";
import copyText from "@/utils/clipboard";
import { startDiscordLoginFrom } from "@/utils/discordLogin";
import { currentPath } from "@/utils/urlPath";
import {
  ExcludedFile,
  UploadUnit,
  buildUploadBatches,
  classifyIncoming,
  duplicateNotice,
  uploadErrorMessage,
} from "@/utils/replayUpload";
import { STALE_TIME } from "@/constants/staleTime";
import { ButtonSpinner, ClanErrorBanner } from "@/features/clanManage/ClanUi";
import { REPLAY_CARD } from "@/features/replay/replayStyles";
import ReplayDropzone from "@/features/replay/ReplayDropzone";
import SelectedFileList from "@/features/replay/SelectedFileList";
import UploadResultList from "@/features/replay/UploadResultList";
import RecentReplayCard from "@/features/replay/RecentReplayCard";
import DeleteReplayModal from "@/features/replay/DeleteReplayModal";
import { DELETE_CLOSED_MESSAGE, isReplayDeleteClosed } from "@/features/replay/replayDeadline";
import ReplayIcon from "@/features/replay/ReplayIcon";

const GateCard = ({ message, children }: { message: string; children?: React.ReactNode }) => (
  <div className={`${REPLAY_CARD} px-6 py-14 text-center`}>
    <p className="text-[15px] text-surface-subtle">{message}</p>
    {children}
  </div>
);

const ReplayPage = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<ReplayUploadData | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [excluded, setExcluded] = useState<ExcludedFile[]>([]);
  const [duplicates, setDuplicates] = useState<string[]>([]);
  const [uploadProgress, setUploadProgress] = useState<{ done: number; total: number } | null>(
    null
  );
  const toast = useToastMessage();

  const {
    guildId,
    isLoggedIn,
    isAuthPending,
    isAuthError,
    isLoadingGuilds,
    isMember,
    hasOwnGuild,
    uploadNick,
    currentRole,
  } = usePageHeader();
  useLeaveWarning(isUploading, UPLOADING_MESSAGE);
  const isGatePending = isAuthPending || (isLoggedIn && isLoadingGuilds);
  const canDeleteReplay = hasMinRole(currentRole, "userUploader");
  const [confirmingCode, setConfirmingCode] = useState<string | null>(null);
  const [deletingCode, setDeletingCode] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const {
    data: replayListData,
    isLoading: isLoadingList,
    isLoadingError: isListError,
    refetch: refetchList,
  } = useQuery<ReplayLog[]>({
    queryKey: ["replayList", guildId],
    queryFn: () => getReplayList(guildId),
    enabled: !!guildId && isLoggedIn && isMember,
    staleTime: STALE_TIME.MINUTE_1,
  });

  const replayList = replayListData?.slice(0, 10) ?? [];

  const totalSizeMB = (files.reduce((sum, f) => sum + f.size, 0) / 1024 / 1024).toFixed(1);

  const addFiles = useCallback(
    (incoming: FileList | null) => {
      if (!incoming) return;
      const taken = new Set([...files.map((f) => f.name), ...excluded.map((e) => e.name)]);
      const { valid, excluded: rejected, duplicates: skipped } = classifyIncoming(incoming, taken);

      setDuplicates(skipped);
      if (valid.length > 0) {
        setFiles((prev) => [...prev, ...valid]);
        setUploadResult(null);
        setUploadError(null);
      }
      if (rejected.length > 0) setExcluded((prev) => [...prev, ...rejected]);
    },
    [files, excluded]
  );

  const clearFiles = () => {
    setFiles([]);
    setExcluded([]);
    setDuplicates([]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExcluded = (index: number) => {
    setExcluded((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCopy = async (code: string) => {
    try {
      await copyText(code);
      toast.show("리플레이 코드를 복사했습니다.");
    } catch {
      toast.show("복사하지 못했습니다.", { tone: "error" });
    }
  };

  const handleDeleteReplay = async (replayCode: string) => {
    if (deletingCode) return;
    setDeletingCode(replayCode);
    setDeleteError(null);
    try {
      await deleteReplay(guildId, replayCode);
    } catch (err: unknown) {
      setDeleteError(
        isApiError(err) && err.errorType === "replay-delete-window-closed"
          ? DELETE_CLOSED_MESSAGE
          : "리플레이 삭제에 실패했습니다. 잠시 후 다시 시도해주세요."
      );
      setDeletingCode(null);
      return;
    }
    await refetchList();
    setDeletingCode(null);
    setConfirmingCode(null);
    toast.show("리플레이를 삭제했습니다.");
  };

  const handleUpload = async () => {
    if (!guildId || files.length === 0 || isUploading) return;
    setIsUploading(true);
    setUploadResult(null);
    setUploadError(null);
    setDuplicates([]);
    const total = files.length;
    setUploadProgress({ done: 0, total });

    // 전송 전에 .rofl에서 백엔드가 쓰는 구간만 잘라낸다(파일당 12~18MB → 약 119KB).
    // 마지막 4바이트만 읽으므로 파일 수가 많아도 순식간에 끝난다.
    const units: UploadUnit[] = await Promise.all(
      files.map(async (file) => ({ original: file, upload: await sliceRoflForUpload(file) }))
    );

    // 요청 바디 한계(Cloudflare 100MB)를 넘지 않도록 용량·개수 기준으로 배치를 나눠 순차 전송한다.
    // 배치가 끝날 때마다 성공/실패 결과와 처리된 파일을 즉시 반영한다.
    const batches = buildUploadBatches(units);
    const succeeded: ReplayUploadSuccess[] = [];
    const failed: ReplayUploadFailed[] = [];
    let done = 0;
    let errorMsg: string | null = null;

    for (let b = 0; b < batches.length; b += 1) {
      const batch = batches[b];
      try {
        // eslint-disable-next-line no-await-in-loop
        const result = await uploadReplays(
          guildId,
          batch.map((unit) => unit.upload),
          uploadNick ?? ""
        );
        succeeded.push(...(result?.succeeded ?? []));
        failed.push(...(result?.failed ?? []));
        done += batch.length;
        setUploadProgress({ done, total });
        setUploadResult({ succeeded: [...succeeded], failed: [...failed] });
        // 처리된 배치는 목록에서 즉시 제거(미처리분은 남겨 재시도 가능)
        setFiles((prev) => prev.filter((f) => !batch.some((unit) => unit.original === f)));
      } catch (err: unknown) {
        errorMsg = uploadErrorMessage(err);
        break;
      }
    }

    if (errorMsg) setUploadError(errorMsg);
    else setExcluded([]);

    if (succeeded.length + failed.length > 0) {
      track("replay_uploaded", { succeeded: succeeded.length, failed: failed.length });
    }

    await refetchList();
    setUploadProgress(null);
    setIsUploading(false);
  };

  const uploadPercent = uploadProgress
    ? Math.round((uploadProgress.done / Math.max(uploadProgress.total, 1)) * 100)
    : 0;

  const uploadPanel = (() => {
    if (isGatePending) {
      return (
        <div aria-busy="true" aria-label="불러오는 중" className={`${REPLAY_CARD} p-5`}>
          <SkeletonBar className="h-48 w-full rounded-xl" />
        </div>
      );
    }
    if (isAuthError) return <AuthCheckError />;
    if (!isLoggedIn) {
      return (
        <GateCard message="로그인 후 이용해 주세요.">
          <button
            type="button"
            onClick={() => startDiscordLoginFrom(currentPath())}
            className="mt-5 h-10 rounded-lg bg-landing-discord px-5 text-sm font-semibold text-white transition-colors hover:bg-landing-discordHover"
          >
            디스코드로 로그인
          </button>
        </GateCard>
      );
    }
    if (!hasOwnGuild) return <GateCard message="소속된 클랜이 없습니다." />;
    if (!isMember) return <GateCard message="소속된 클랜에서만 이용할 수 있습니다." />;

    return (
      <div className={`${REPLAY_CARD} flex flex-col gap-5 p-5`}>
        <ReplayDropzone onFiles={addFiles} disabled={isUploading} />

        {(files.length > 0 || excluded.length > 0) && (
          <SelectedFileList
            files={files}
            excluded={excluded}
            disabled={isUploading}
            onRemove={removeFile}
            onRemoveExcluded={removeExcluded}
            onClear={clearFiles}
          />
        )}

        {duplicates.length > 0 && (
          <p role="status" className="break-words text-[13px] leading-relaxed text-yellow">
            {duplicateNotice(duplicates)}
          </p>
        )}

        {files.length > 0 && (
          <div className="flex flex-col gap-3">
            {isUploading && uploadProgress && (
              <div
                role="progressbar"
                aria-label="업로드 진행률"
                aria-valuenow={uploadPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-1.5 overflow-hidden rounded-full bg-surface-chip"
              >
                <div
                  className="h-full rounded-full bg-surface-accent transition-[width] duration-300"
                  style={{ width: `${uploadPercent}%` }}
                />
              </div>
            )}
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] tabular-nums text-surface-muted">
                {isUploading && uploadProgress ? (
                  <>
                    <b className="font-semibold text-surface-heading">
                      {uploadProgress.done}/{uploadProgress.total}
                    </b>{" "}
                    처리됨
                  </>
                ) : (
                  <>
                    <b className="font-semibold text-surface-heading">{files.length}개</b> ·{" "}
                    {totalSizeMB} MB
                  </>
                )}
              </span>
              <button
                type="button"
                onClick={handleUpload}
                disabled={isUploading}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-surface-accent px-5 text-sm font-semibold text-white transition-colors hover:enabled:bg-surface-accentHover disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isUploading ? (
                  <ButtonSpinner />
                ) : (
                  <ReplayIcon name="upload" className="h-4 w-4" strokeWidth={2.2} />
                )}
                {isUploading ? "업로드 중" : `${files.length}개 업로드`}
              </button>
            </div>
          </div>
        )}

        <ClanErrorBanner message={uploadError} />

        {uploadResult && <UploadResultList result={uploadResult} />}
      </div>
    );
  })();

  return (
    <div className="mx-auto w-full pb-16 md:max-w-[1080px]">
      <main className="mt-10 px-4 md:px-0.5">
        <div className="pb-6">
          <h1 className="text-[26px] font-semibold tracking-[-0.4px] text-surface-heading">
            리플레이 업로드
          </h1>
          <p className="mt-2 text-sm leading-[1.6] text-surface-muted">
            내전 리플레이 파일(.rofl)을 올리면 전적에 자동으로 반영됩니다.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.6fr_1fr]">
          {uploadPanel}
          <RecentReplayCard
            replays={replayList}
            isLoading={isGatePending || (isLoggedIn && isMember && isLoadingList)}
            isError={isListError}
            onRetry={refetchList}
            canDelete={canDeleteReplay}
            onCopy={handleCopy}
            onDelete={(replay) => {
              if (isReplayDeleteClosed(replay, Date.now())) {
                toast.show(DELETE_CLOSED_MESSAGE, { tone: "error" });
                return;
              }
              setDeleteError(null);
              setConfirmingCode(replay.replayCode);
            }}
          />
        </div>
      </main>

      <DeleteReplayModal
        replayCode={confirmingCode}
        isDeleting={!!deletingCode}
        error={deleteError}
        onCancel={() => setConfirmingCode(null)}
        onConfirm={handleDeleteReplay}
      />
      <Toast toast={toast} />
    </div>
  );
};

export default ReplayPage;
