import type { Metadata } from "next";
import { SITE_URL } from "@/constants/pageMetadata";
import LandingPage from "@/features/landing/LandingPage";

export const metadata: Metadata = {
  title: "서비스 소개 - GMOK",
  alternates: { canonical: `${SITE_URL}/` },
};

const AboutRoute = () => <LandingPage />;

export default AboutRoute;
