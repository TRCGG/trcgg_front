import { RefObject, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { ShowToast } from "@/hooks/common/useToastMessage";
import { isApiError } from "@/services/apiError";
import { requestImageUpload, STORAGE_UPLOAD_FAILED, uploadToStorage } from "@/services/imageUpload";
import { compressImage } from "@/utils/compressImage";
import { IMAGE_UPLOAD_CONTENT_TYPES, ImageUploadContentType } from "@/data/types/imageUpload";

type ContentUpdater = (update: (content: string) => string) => void;

let tokenSeq = 0;
const nextToken = () => {
  tokenSeq += 1;
  return `${Date.now().toString(36)}${tokenSeq.toString(36)}`;
};

const placeholderOf = (token: string) => `![업로드 중…](uploading:${token})`;

const isUploadContentType = (type: string): type is ImageUploadContentType =>
  (IMAGE_UPLOAD_CONTENT_TYPES as readonly string[]).includes(type);

export const imageFilesOf = (files: FileList | null): File[] =>
  Array.from(files ?? []).filter((file) => file.type.startsWith("image/"));

const uploadFailMessage = (error: unknown): string => {
  if (!isApiError(error)) return "이미지를 읽지 못했습니다. 다른 이미지로 시도해 주세요.";
  if (error.errorType === STORAGE_UPLOAD_FAILED)
    return "이미지를 올리지 못했습니다. 10MB 이하인지 확인하고 다시 붙여넣어 주세요.";
  if (error.status === 401) return "로그인이 필요합니다.";
  if (error.status === 403) return "관리 권한이 없습니다.";
  if (error.status === 408)
    return "업로드가 너무 오래 걸려 멈췄습니다. 연결을 확인하고 다시 붙여넣어 주세요.";
  if (error.status === 503) return "이 서버에서는 이미지 업로드를 사용할 수 없습니다.";
  return "이미지를 올리지 못했습니다. 잠시 후 다시 시도해 주세요.";
};

const uploadImage = async (file: File): Promise<string> => {
  const blob = await compressImage(file);
  if (!isUploadContentType(blob.type)) throw new Error(`Unsupported image type: ${blob.type}`);
  const ticket = await requestImageUpload(blob.type);
  await uploadToStorage(ticket, blob);
  return ticket.publicUrl;
};

/**
 * 붙여넣거나 끌어다 놓은 이미지를 자리표시로 먼저 넣고, 올라가면 그 자리를 이미지 마크다운으로 바꾼다.
 * 업로드 중에도 타이핑이 이어지므로 위치가 아니라 업로드마다 고유한 토큰으로 자리를 찾는다.
 */
const useImageUpload = (
  textareaRef: RefObject<HTMLTextAreaElement | null>,
  updateContent: ContentUpdater,
  notify: ShowToast
) => {
  const [uploadingCount, setUploadingCount] = useState(0);
  const isComposingRef = useRef(false);

  useEffect(() => {
    const handleStart = () => {
      isComposingRef.current = true;
    };
    const handleEnd = () => {
      isComposingRef.current = false;
    };
    document.addEventListener("compositionstart", handleStart);
    document.addEventListener("compositionend", handleEnd);
    return () => {
      document.removeEventListener("compositionstart", handleStart);
      document.removeEventListener("compositionend", handleEnd);
    };
  }, []);

  // 한글 조합 중에 value를 바꾸면 조합이 끊겨 "하한"처럼 글자가 겹치므로 조합이 끝나길 기다린다.
  const waitForComposition = async (): Promise<void> => {
    if (!isComposingRef.current) return;
    await new Promise<void>((resolve) => {
      document.addEventListener("compositionend", () => setTimeout(resolve), { once: true });
    });
    await waitForComposition();
  };

  const replacePlaceholder = (token: string, next: string) => {
    const placeholder = placeholderOf(token);
    const applyReplacement = () =>
      updateContent((content) => content.replace(placeholder, () => next));

    const textarea = textareaRef.current;
    const index = textarea ? textarea.value.indexOf(placeholder) : -1;
    if (!textarea || index === -1) {
      applyReplacement();
      return;
    }

    const { selectionStart, selectionEnd, selectionDirection } = textarea;
    const replacedEnd = index + next.length;
    const shift = (position: number) =>
      position <= index
        ? position
        : Math.max(replacedEnd, position + next.length - placeholder.length);

    // value가 바뀌면 커서가 본문 끝으로 가므로, 다음 입력이 끼어들기 전에 동기로 반영하고 되돌린다.
    flushSync(applyReplacement);
    textarea.setSelectionRange(shift(selectionStart), shift(selectionEnd), selectionDirection);
  };

  const insertImages = (textarea: HTMLTextAreaElement, files: File[]) => {
    // 압축하면 첫 장면만 남으므로 GIF는 받지 않는다.
    const uploadable = files.filter((file) => file.type !== "image/gif");
    if (uploadable.length < files.length) notify("GIF는 올릴 수 없습니다.", { tone: "error" });
    if (uploadable.length === 0) return;

    const uploads = uploadable.map((file) => ({ file, token: nextToken() }));
    const inserted = uploads.map(({ token }) => placeholderOf(token)).join("\n");
    const { selectionStart, selectionEnd } = textarea;
    const caret = selectionStart + inserted.length;

    updateContent(
      (content) => content.slice(0, selectionStart) + inserted + content.slice(selectionEnd)
    );
    requestAnimationFrame(() => textarea.setSelectionRange(caret, caret));

    setUploadingCount((count) => count + uploads.length);
    uploads.forEach(({ file, token }) => {
      uploadImage(file)
        .then(async (publicUrl) => {
          await waitForComposition();
          replacePlaceholder(token, `![](${publicUrl})`);
        })
        .catch(async (error: unknown) => {
          await waitForComposition();
          replacePlaceholder(token, "");
          notify(uploadFailMessage(error), { tone: "error" });
        })
        .finally(() => setUploadingCount((count) => count - 1));
    });
  };

  return { uploadingCount, insertImages };
};

export default useImageUpload;
