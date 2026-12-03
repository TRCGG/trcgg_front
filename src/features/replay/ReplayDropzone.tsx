import { DragEvent, useRef, useState } from "react";
import { MAX_FILE_SIZE_MB } from "@/utils/replayUpload";
import ReplayIcon from "./ReplayIcon";

interface Props {
  onFiles: (files: FileList | null) => void;
  disabled?: boolean;
}

const ReplayDropzone = ({ onFiles, disabled = false }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };
  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (!disabled) onFiles(e.dataTransfer.files);
  };

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`group flex w-full select-none flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-5 py-10 text-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blueText disabled:cursor-not-allowed disabled:opacity-50 ${
          isDragging
            ? "border-surface-accent bg-[theme(colors.surface.accent/0.1)]"
            : "border-surface-chipBorder bg-transparent hover:enabled:border-surface-accentBorder hover:enabled:bg-[theme(colors.surface.accent/0.04)]"
        }`}
      >
        <span
          className={`grid h-12 w-12 place-items-center rounded-xl border transition-colors ${
            isDragging
              ? "border-surface-accentBorder bg-surface-accent text-white"
              : "border-surface-chipBorder bg-surface-chip text-surface-subtle group-hover:border-surface-accentBorder group-hover:text-blueText"
          }`}
        >
          <ReplayIcon name="upload" className="h-[22px] w-[22px]" strokeWidth={1.8} />
        </span>
        <span className="flex flex-col gap-1">
          <span className="text-[15px] font-semibold text-surface-heading">
            {isDragging ? "여기에 놓으면 추가됩니다" : "리플레이 파일을 끌어다 놓으세요"}
          </span>
          <span className="text-[13px] text-surface-muted">
            또는 <span className="text-surface-accentText">클릭해서 선택</span> · .rofl · 파일당{" "}
            {MAX_FILE_SIZE_MB}MB까지
          </span>
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".rofl"
        multiple
        className="hidden"
        onChange={(e) => {
          onFiles(e.target.files);
          // 같은 파일을 지웠다가 다시 고를 때도 onChange가 불리게 비워 둔다.
          e.target.value = "";
        }}
      />
    </>
  );
};

export default ReplayDropzone;
