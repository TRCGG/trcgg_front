import type { Metadata } from "next";
import { NO_INDEX } from "@/constants/pageMetadata";
import LandingPage from "@/features/landing/LandingPage";
import { TOURNAMENT_LANDING } from "@/features/landing/landingContent";

// 메뉴에 노출하지 않는 숨김 페이지. 링크를 아는 사람만 들어온다.
export const metadata: Metadata = {
  title: "토너먼트 코드로 내전하기 - GMOK",
  ...NO_INDEX,
};

const TournamentLandingRoute = () => <LandingPage content={TOURNAMENT_LANDING} />;

export default TournamentLandingRoute;
