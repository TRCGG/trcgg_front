import { createContext, ReactNode, useContext } from "react";
import Toast from "@/components/ui/Toast";
import useToastMessage, { ShowToast } from "@/hooks/common/useToastMessage";

const BoardToastContext = createContext<ShowToast>(() => {});

/** BoardLayout이 페이지 이동 사이에도 유지되므로, 저장 후 목록으로 넘어가도 안내가 남는다. */
export const BoardToastProvider = ({ children }: { children: ReactNode }) => {
  const toast = useToastMessage();

  return (
    <BoardToastContext.Provider value={toast.show}>
      {children}
      <Toast toast={toast} />
    </BoardToastContext.Provider>
  );
};

export const useBoardToast = () => useContext(BoardToastContext);
