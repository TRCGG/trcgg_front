import { useEffect, useRef, useState } from "react";
import { TOSS_DONATION_ACCOUNT } from "@/constants/links";

const COPIED_MS = 2000;
const { bank, accountNo } = TOSS_DONATION_ACCOUNT;
// 은행 앱 대부분이 클립보드에서 '은행명 계좌번호'를 읽어 받는 계좌를 자동으로 채운다.
const COPY_TEXT = `${bank} ${accountNo}`;
const DISPLAY_ACCOUNT = `${accountNo.slice(0, 3)}-${accountNo.slice(3, 9)}-${accountNo.slice(9)}`;

// clipboard API는 HTTPS(보안 컨텍스트)에서만 열려 있어, 그 밖에서는 선택 후 복사로 대신한다.
const copyText = async (text: string) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.className = "fixed -left-[9999px] opacity-0";
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand("copy");
  textarea.remove();
  if (!ok) throw new Error("copy failed");
};

const ICON_PROPS = {
  "aria-hidden": true,
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const CopyIcon = () => (
  <svg {...ICON_PROPS}>
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15H4a1 1 0 01-1-1V4a1 1 0 011-1h10a1 1 0 011 1v1" />
  </svg>
);

const CheckIcon = () => (
  <svg {...ICON_PROPS}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

/** 토스 앱이 없는 사람이 다른 은행 앱으로 보낼 수 있게 계좌를 보여 주고 복사하게 한다. */
const DonationAccountCopy = () => {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const handleCopy = async () => {
    try {
      await copyText(COPY_TEXT);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), COPIED_MS);
  };

  return (
    <div className="mt-3 rounded-lg border border-donation-fieldBorder bg-donation-field px-3.5 py-3">
      <div className="text-[12.5px] text-donation-muted">토스 앱이 없다면 계좌로 송금해 주세요</div>
      <div className="mt-1.5 flex items-center gap-3">
        <div className="min-w-0 flex-1 text-[15px] text-donation-heading">
          {bank} <b className="tabular-nums">{DISPLAY_ACCOUNT}</b>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="계좌번호 복사"
          title={status === "copied" ? "복사됨" : "계좌번호 복사"}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
            status === "copied"
              ? "border-blueText bg-blue text-blueText"
              : "border-donation-outline bg-donation-chip text-donation-label hover:border-donation-muted hover:text-donation-heading"
          }`}
        >
          {status === "copied" ? <CheckIcon /> : <CopyIcon />}
        </button>
      </div>
      <span role="status" className="sr-only">
        {status === "copied" ? "계좌번호를 복사했습니다." : ""}
      </span>
      {status === "failed" && (
        <div role="alert" className="mt-1.5 text-[12.5px] text-donation-error">
          복사하지 못했습니다. 계좌번호를 직접 입력해 주세요.
        </div>
      )}
    </div>
  );
};

export default DonationAccountCopy;
