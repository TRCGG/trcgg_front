import { useQuery } from "@tanstack/react-query";
import { AdminPostDetail } from "@/data/types/post";
import { getAdminPost } from "@/services/post";
import { isApiError } from "@/services/apiError";

const useAdminPostDetail = (id: number | null, enabled: boolean) => {
  const { data, error, isLoadingError, isLoading, refetch } = useQuery<AdminPostDetail>({
    queryKey: ["adminPost", "detail", id],
    queryFn: () => getAdminPost(id as number),
    enabled: enabled && id !== null,
  });

  return {
    post: data ?? null,
    isNotFound: isApiError(error) && error.status === 404,
    isLoadingError,
    isLoading,
    refetch,
  };
};

export default useAdminPostDetail;
