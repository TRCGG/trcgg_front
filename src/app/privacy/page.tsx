import fs from "fs";
import path from "path";
import type { Metadata } from "next";
import LegalDocument from "@/components/layout/LegalDocument";
import { fillTemplateVars } from "@/utils/markdown";

export const metadata: Metadata = { title: "개인정보처리방침 - GMOK" };

const PrivacyRoute = () => {
  const markdown = fs.readFileSync(path.join(process.cwd(), "content", "PRIVACY.md"), "utf8");
  return <LegalDocument markdown={fillTemplateVars(markdown)} />;
};

export default PrivacyRoute;
