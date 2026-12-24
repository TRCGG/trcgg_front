import Link from "next/link";

import Wordmark from "@/components/ui/Wordmark";
import ReactMarkdown, { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { legalUrlTransform, remarkHeadingIds } from "@/utils/markdown";

const REMARK_PLUGINS = [remarkGfm, remarkHeadingIds];

const COMPONENTS: Components = {
  // 표가 휴대폰보다 넓으면 페이지 전체가 아니라 표만 옆으로 넘긴다.
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
};

interface LegalDocumentProps {
  markdown: string;
}

const LegalDocument = ({ markdown }: LegalDocumentProps) => (
  <div className="mx-auto w-full max-w-[820px] px-5 py-10 md:py-14">
    <Link href="/" className="mb-8 inline-flex opacity-90 hover:opacity-100">
      <Wordmark title="GMOK" className="h-4 text-surface-heading" />
    </Link>
    <article className="legal-doc">
      <ReactMarkdown
        remarkPlugins={REMARK_PLUGINS}
        urlTransform={legalUrlTransform}
        components={COMPONENTS}
      >
        {markdown}
      </ReactMarkdown>
    </article>
  </div>
);

export default LegalDocument;
