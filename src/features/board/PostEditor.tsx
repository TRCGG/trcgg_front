import { ChangeEvent, ClipboardEvent, DragEvent, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AdminPostDetail,
  PostCategory,
  POST_CATEGORIES,
  POST_CATEGORY_LABEL,
  POST_CONTENT_MAX,
  POST_TITLE_MAX,
} from "@/data/types/post";
import useExpiryDraft from "@/hooks/auth/useExpiryDraft";
import useLeaveWarning from "@/hooks/common/useLeaveWarning";
import usePostMutations from "@/hooks/post/usePostMutations";
import useImageUpload, { imageFilesOf } from "@/hooks/post/useImageUpload";
import { useBoardToast } from "@/features/board/BoardToast";
import ConfirmDialog, {
  DIALOG_BTN_DANGER,
  DIALOG_BTN_NEUTRAL,
} from "@/features/board/ConfirmDialog";
import PostBlocks, { hasPostBlocks } from "@/features/board/PostBlocks";
import {
  BTN_CANCEL,
  BTN_DANGER_OUTLINE,
  BTN_NEUTRAL,
  BTN_PRIMARY,
} from "@/features/board/buttonClass";
import {
  diffPostForm,
  failMessage,
  PostForm,
  PostFormErrors,
  PostSnapshot,
  toSnapshot,
  validatePostForm,
} from "@/features/board/postForm";
import { getPostStatus, POST_STATUS_LABEL } from "@/features/board/postMeta";

interface PostEditorProps {
  /** 없으면 새 글 작성이다. */
  post?: AdminPostDetail;
  /** 새 글의 처음 분류. 관리 목록에서 보던 탭을 이어받는다. */
  initialCategory?: PostCategory;
  listHref: string;
}

const snapshotOf = (post: AdminPostDetail): PostSnapshot => ({
  category: post.category,
  title: post.title,
  content: post.content,
  sortOrder: post.sortOrder,
});

const fieldBorder = (error?: string) =>
  error ? "border-board-dangerBorder" : "border-surface-chipBorder";

const labelClass = "mb-1.5 block text-[13px] text-landing-bodySecondary";
const errorClass = "mt-1 text-[12.5px] text-board-dangerText";
const inputClass =
  "w-full rounded border bg-surface-field px-2.5 text-base text-board-heading placeholder:text-board-faint";

type ContentView = "edit" | "preview" | "split";

const CONTENT_VIEWS: { key: ContentView; label: string }[] = [
  { key: "edit", label: "본문" },
  { key: "preview", label: "미리보기" },
  { key: "split", label: "나란히 보기" },
];

const PostEditor = ({ post, initialCategory = "devlog", listHref }: PostEditorProps) => {
  const router = useRouter();
  const toast = useBoardToast();
  const { create, update, remove } = usePostMutations();

  const [form, setForm] = useState<PostForm>(() =>
    post
      ? {
          category: post.category,
          title: post.title,
          content: post.content,
        }
      : {
          category: initialCategory,
          title: "",
          content: "",
        }
  );
  const [original, setOriginal] = useState<PostSnapshot | null>(() =>
    post ? snapshotOf(post) : null
  );
  const [errors, setErrors] = useState<PostFormErrors>({});
  const [view, setView] = useState<ContentView>("edit");
  const [deleteOpen, setDeleteOpen] = useState(false);

  const diff = original ? diffPostForm(form, original) : {};
  const dirty = Object.keys(diff).length > 0;
  const pending = create.isPending || update.isPending || remove.isPending;
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const { uploadingCount, insertImages } = useImageUpload(
    contentRef,
    (edit) => setForm((prev) => ({ ...prev, content: edit(prev.content) })),
    toast
  );
  const uploading = uploadingCount > 0;
  const titleLength = form.title.trim().length;

  const hasUnsaved =
    !create.isSuccess && !remove.isSuccess && (post ? dirty : !!(form.title || form.content));
  useLeaveWarning(hasUnsaved || uploading);
  useExpiryDraft({
    name: `post:${post?.id ?? "new"}`,
    values: form,
    isDirty: hasUnsaved,
    onRestore: setForm,
  });

  const setField =
    (key: keyof PostForm) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((prev) => ({ ...prev, [key]: e.target.value }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

  const handleContentPaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    if (e.clipboardData.getData("text/plain").trim()) return;
    const images = imageFilesOf(e.clipboardData.files);
    if (images.length === 0) return;
    e.preventDefault();
    insertImages(e.currentTarget, images);
  };

  const handleContentDragOver = (e: DragEvent<HTMLTextAreaElement>) => {
    // Firefox는 textarea에 파일을 놓지 못하게 막으므로, 직접 받는다고 알려야 drop이 발생한다.
    if (e.dataTransfer.types.includes("Files")) e.preventDefault();
  };

  const handleContentDrop = (e: DragEvent<HTMLTextAreaElement>) => {
    if (e.dataTransfer.files.length === 0) return;
    // 이미지가 아닌 파일도 막지 않으면 브라우저가 그 파일을 열어 쓰던 글이 사라질 수 있다.
    e.preventDefault();
    const images = imageFilesOf(e.dataTransfer.files);
    if (images.length === 0) return;
    const textarea = e.currentTarget;
    // 붙여넣기와 달리 드롭은 선택한 글을 바꾸려는 동작이 아니므로 선택을 풀고 그 뒤에 넣는다.
    textarea.setSelectionRange(textarea.selectionEnd, textarea.selectionEnd);
    insertImages(textarea, images);
  };

  const validate = () => {
    const next = validatePostForm(form);
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submitCreate = (isPublished: boolean) => {
    if (!validate()) return;
    create.mutate(
      { ...toSnapshot(form), isPublished },
      {
        onSuccess: (created) => {
          toast(isPublished ? "등록되었습니다." : "임시 저장되었습니다.");
          router.push(`/board/admin?category=${created.category}`);
        },
        onError: (error) => toast(failMessage(error, "저장"), { tone: "error" }),
      }
    );
  };

  const submitEdit = () => {
    if (!post || !validate() || !dirty) return;
    update.mutate(
      { id: post.id, input: diff },
      {
        onSuccess: (saved) => {
          setOriginal(snapshotOf(saved));
          toast("저장되었습니다.");
        },
        onError: (error) => toast(failMessage(error, "저장"), { tone: "error" }),
      }
    );
  };

  const setPublished = (isPublished: boolean, onDone?: () => void) => {
    if (!post) return;
    update.mutate(
      { id: post.id, input: { isPublished } },
      {
        onSuccess: () => {
          onDone?.();
          toast(isPublished ? "공개했습니다." : "비공개로 전환했습니다.");
        },
        onError: (error) => toast(failMessage(error, "처리"), { tone: "error" }),
      }
    );
  };

  const confirmDelete = () => {
    if (!post) return;
    remove.mutate(post.id, {
      onSuccess: () => {
        toast("삭제되었습니다.");
        router.push(`/board/admin?category=${post.category}`);
      },
      onError: (error) => toast(failMessage(error, "삭제"), { tone: "error" }),
    });
  };

  const segmentClass = (on: boolean) =>
    `rounded-[5px] px-3 py-[5px] text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-landing-gold ${
      on
        ? "bg-board-segmentActive font-bold text-board-heading shadow-[0_1px_2px_theme(colors.landing.bgOverlay/0.6)]"
        : "text-board-meta hover:text-primary1"
    }`;

  return (
    <div className="mx-auto max-w-[900px]">
      <Link
        href={listHref}
        className="mb-5 inline-flex items-center gap-1.5 text-[13px] text-board-meta hover:text-primary1"
      >
        <span aria-hidden="true">←</span>관리 목록으로
      </Link>
      <div className="mb-[22px] flex flex-wrap items-baseline gap-2.5">
        <h1 className="text-[22px] font-bold tracking-[-0.4px] text-board-heading sm:text-[26px]">
          {post ? "글 수정" : "글쓰기"}
        </h1>
        {post && (
          <>
            <span
              className={`text-[13px] ${
                post.isPublished ? "text-board-published" : "text-board-meta"
              }`}
            >
              {POST_STATUS_LABEL[getPostStatus(post)]}
            </span>
            <Link
              href={`/board/${post.id}`}
              className="ml-1 text-[13px] text-landing-bodySecondary underline underline-offset-[3px]"
            >
              사용자 화면에서 보기
            </Link>
          </>
        )}
      </div>

      <div className="border-t border-surface-chipBorder">
        <div className="flex flex-wrap gap-x-4 gap-y-3 border-b border-board-rowLine py-[18px]">
          <div className="flex-[0_1_200px]">
            <label htmlFor="post-category">
              <span className={labelClass}>분류</span>
              <select
                id="post-category"
                value={form.category}
                onChange={setField("category")}
                className={`${inputClass} h-10 md:text-sm border-surface-chipBorder [color-scheme:dark]`}
              >
                {POST_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {POST_CATEGORY_LABEL[category]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="border-b border-board-rowLine py-[18px]">
          <label htmlFor="post-title">
            <span className="mb-1.5 flex items-baseline justify-between">
              <span className="text-[13px] text-landing-bodySecondary">제목</span>
              <span
                aria-hidden="true"
                className={`text-xs tabular-nums ${
                  titleLength > POST_TITLE_MAX ? "text-board-dangerText" : "text-board-faint"
                }`}
              >
                {titleLength}/{POST_TITLE_MAX}
              </span>
            </span>
            <input
              id="post-title"
              type="text"
              maxLength={POST_TITLE_MAX}
              value={form.title}
              onChange={setField("title")}
              className={`${inputClass} h-[42px] px-3 md:text-[15px] ${fieldBorder(errors.title)}`}
            />
          </label>
          {errors.title && (
            <div role="alert" className={errorClass}>
              {errors.title}
            </div>
          )}
        </div>

        <div className="py-[18px]">
          <div className="mb-1.5 flex flex-wrap items-end justify-between gap-2">
            <div
              role="tablist"
              aria-label="본문 보기"
              className="inline-flex gap-0.5 rounded-md border border-surface-chipBorder bg-surface-field p-[3px]"
            >
              {CONTENT_VIEWS.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={view === key}
                  onClick={() => setView(key)}
                  className={segmentClass(view === key)}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="flex items-baseline gap-3">
              {uploading && (
                <span role="status" className="text-xs text-board-meta">
                  이미지 업로드 중 ({uploadingCount})
                </span>
              )}
              <span
                className={`text-xs tabular-nums ${
                  form.content.length > POST_CONTENT_MAX
                    ? "text-board-dangerText"
                    : "text-board-faint"
                }`}
              >
                {form.content.length.toLocaleString()}/{POST_CONTENT_MAX.toLocaleString()}
              </span>
            </span>
          </div>
          <div className={view === "split" ? "grid gap-3 md:grid-cols-2" : ""}>
            {view !== "preview" && (
              <label htmlFor="post-content" className="block">
                <span className="sr-only">본문 (마크다운)</span>
                <textarea
                  ref={contentRef}
                  id="post-content"
                  maxLength={POST_CONTENT_MAX}
                  value={form.content}
                  onChange={setField("content")}
                  onPaste={handleContentPaste}
                  onDragOver={handleContentDragOver}
                  onDrop={handleContentDrop}
                  className={`block min-h-[380px] w-full resize-y rounded border bg-surface-field px-3.5 py-3 font-mono text-base leading-[1.7] md:text-sm text-board-subheading ${fieldBorder(
                    errors.content
                  )}`}
                />
              </label>
            )}
            {view !== "edit" && (
              <div
                className={`min-h-[380px] overflow-y-auto rounded border border-surface-chipBorder bg-surface-field px-[18px] py-3.5 ${
                  // 높이는 본문 입력란이 정하고, 미리보기가 길면 그 안에서 스크롤한다.
                  view === "split" ? "md:h-0 md:min-h-full" : ""
                }`}
              >
                {hasPostBlocks(form.content) ? (
                  <PostBlocks content={form.content} variant="preview" />
                ) : (
                  <p className="text-sm text-board-faint">작성된 내용이 없습니다.</p>
                )}
              </div>
            )}
          </div>
          {errors.content && (
            <div role="alert" className={errorClass}>
              {errors.content}
            </div>
          )}
          <ul className="mt-2.5 list-disc pl-4 text-[12.5px] leading-[1.8] text-board-meta">
            <li>마크다운 문법을 사용할 수 있습니다.</li>
            <li>
              밑줄은 <code className="font-mono">{"<u>텍스트</u>"}</code>로 씁니다.
            </li>
            <li>
              표는 <code className="font-mono">| 제목 | 제목 |</code> 줄 바로 아래에{" "}
              <code className="font-mono">|---|---|</code> 줄을 넣어 만듭니다.
            </li>
            <li>
              이미지는 본문에 붙여넣거나 끌어다 놓으면 올라갑니다. GIF는 올릴 수 없습니다. 업로드
              중에는 저장할 수 없습니다.
            </li>
            <li>
              올린 이미지는 글을 저장해야 유지됩니다. 하루 넘게 저장하지 않으면 지워질 수 있으니
              오래 쓰는 글은 중간에 임시 저장해 주세요.
            </li>
            <li>
              외부 이미지 URL도 쓸 수 있습니다. 디스코드 첨부 링크는 일정 시간이 지나면 만료되므로
              사용하지 마세요.
            </li>
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-board-divider pt-[18px]">
          <div>
            {post && (
              <button
                type="button"
                disabled={pending}
                onClick={() => setDeleteOpen(true)}
                className={`${BTN_DANGER_OUTLINE} px-4 py-[9px]`}
              >
                삭제
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={listHref} className={`${BTN_CANCEL} px-4 py-[9px]`}>
              취소
            </Link>
            {post ? (
              <>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setPublished(!post.isPublished)}
                  className={`${BTN_NEUTRAL} px-4 py-[9px]`}
                >
                  {post.isPublished ? "비공개 전환" : "공개"}
                </button>
                <button
                  type="button"
                  disabled={!dirty || pending || uploading}
                  onClick={submitEdit}
                  className={`${BTN_PRIMARY} px-[18px] py-[9px]`}
                >
                  저장
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  disabled={pending || uploading}
                  onClick={() => submitCreate(false)}
                  className={`${BTN_NEUTRAL} px-4 py-[9px]`}
                >
                  임시 저장
                </button>
                <button
                  type="button"
                  disabled={pending || uploading}
                  onClick={() => submitCreate(true)}
                  className={`${BTN_PRIMARY} px-[18px] py-[9px]`}
                >
                  등록
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {post && (
        <ConfirmDialog
          isOpen={deleteOpen}
          title="게시글 삭제"
          onCancel={() => setDeleteOpen(false)}
          actions={
            <>
              {post.isPublished && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setPublished(false, () => setDeleteOpen(false))}
                  className={DIALOG_BTN_NEUTRAL}
                >
                  비공개 전환
                </button>
              )}
              <button
                type="button"
                disabled={pending}
                onClick={confirmDelete}
                className={DIALOG_BTN_DANGER}
              >
                삭제
              </button>
            </>
          }
        >
          <p className="mb-1 truncate text-sm font-medium text-surface-heading">{post.title}</p>
          <p className="mb-5 text-sm leading-relaxed text-surface-subtle">
            삭제한 글은 복구할 수 없습니다. 노출만 중단하려면 &apos;비공개 전환&apos;을 이용하세요.
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
};

export default PostEditor;
