import fs from "fs";
import path from "path";
import type { Metadata } from "next";
import LegalDocument from "@/components/layout/LegalDocument";
import { fillTemplateVars } from "@/utils/markdown";

export const metadata: Metadata = { title: "이용약관 - GMOK" };

const TermsRoute = () => {
  const markdown = fs.readFileSync(path.join(process.cwd(), "content", "TERMS.md"), "utf8");
  return <LegalDocument markdown={fillTemplateVars(markdown)} />;
};

export default TermsRoute;
