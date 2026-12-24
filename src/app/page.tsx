import type { Metadata } from "next";
import { SITE_URL } from "@/constants/pageMetadata";
import HomePage from "@/features/home/HomePage";

export const metadata: Metadata = {
  title: "GMOK - 롤 내전 전적·통계",
  alternates: { canonical: `${SITE_URL}/` },
};

const HomeRoute = () => <HomePage />;

export default HomeRoute;
