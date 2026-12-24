import { ReactNode } from "react";

interface Props {
  text: string;
  children?: ReactNode;
}

const TextCard = ({ text, children }: Props) => (
  <main className="mt-14 flex flex-col gap-3">
    <div className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border border-surface-cardBorder bg-surface-card px-4 py-10 text-center">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-9 w-9 text-surface-subtle"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8h.01M11 12h1v4h1" />
      </svg>
      <p className="text-sm text-surface-muted">{text}</p>
      {children}
    </div>
  </main>
);

export default TextCard;
