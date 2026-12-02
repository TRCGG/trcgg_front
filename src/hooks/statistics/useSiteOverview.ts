import { useQuery } from "@tanstack/react-query";
import { SiteOverview } from "@/data/types/statistics";
import { getSiteOverview } from "@/services/statistics";
import { STALE_TIME } from "@/constants/staleTime";

const useSiteOverview = () =>
  useQuery<SiteOverview>({
    queryKey: ["siteOverview"],
    queryFn: getSiteOverview,
    staleTime: STALE_TIME.MINUTES_10,
    refetchOnWindowFocus: false,
  });

export default useSiteOverview;
