import LoadErrorCard from "@/components/ui/LoadErrorCard";
import useGuildManagement from "@/hooks/auth/useGuildManagement";

/** 로그인이나 클랜 확인이 서버 문제로 실패했을 때, 로그아웃됐거나 클랜이 없다는 안내 대신 보여 준다. */
const AuthCheckError = ({ className }: { className?: string }) => {
  const { isLoggedIn, retryAuth } = useGuildManagement();
  return (
    <LoadErrorCard
      className={className}
      message={
        isLoggedIn
          ? "클랜 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."
          : "로그인 상태를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요."
      }
      onRetry={retryAuth}
    />
  );
};

export default AuthCheckError;
