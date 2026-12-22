import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DONATION_AMOUNT_MAX,
  DONATION_AMOUNT_MIN,
  DONATION_MESSAGE_MAX,
  DONATION_NAME_MAX,
  DONATION_PENDING_LIMIT,
} from "@/data/types/donation";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import useDemo from "@/hooks/demo/useDemo";
import useCreateDonation from "@/hooks/donation/useCreateDonation";
import { isApiError } from "@/services/apiError";
import startDiscordLogin from "@/utils/discordLogin";
import { saveLoginReturnPath } from "@/utils/loginReturnPath";

export type DonationStep = "form" | "pay" | "done";

export interface DonationFormValues {
  amount: number;
  isCustomAmount: boolean;
  message: string;
  displayName: string;
  depositorName: string;
  isAnonymous: boolean;
}

export interface DonationFormErrors {
  amount?: string;
  displayName?: string;
  depositorName?: string;
}

interface DonationDraft {
  step: DonationStep;
  values: DonationFormValues;
}

const DRAFT_KEY = "donation-draft";
const AMOUNT_INPUT_DIGITS = 9;

const INITIAL_VALUES: DonationFormValues = {
  amount: 5000,
  isCustomAmount: false,
  message: "",
  displayName: "",
  depositorName: "",
  isAnonymous: false,
};

const validate = (values: DonationFormValues): DonationFormErrors => {
  const errors: DonationFormErrors = {};
  if (values.amount < DONATION_AMOUNT_MIN || values.amount > DONATION_AMOUNT_MAX) {
    errors.amount = `${DONATION_AMOUNT_MIN.toLocaleString("ko-KR")}원 이상 ${DONATION_AMOUNT_MAX.toLocaleString("ko-KR")}원 이하로 입력해 주세요.`;
  }
  if (!values.isAnonymous && !values.displayName.trim()) {
    errors.displayName = "공개 이름을 입력하거나 익명을 선택해 주세요.";
  }
  if (!values.depositorName.trim()) errors.depositorName = "입금자명을 입력해 주세요.";
  return errors;
};

const submitErrorMessage = (error: unknown): string => {
  if (isApiError(error) && error.status === 429) {
    return `승인 대기 중인 후원이 이미 ${DONATION_PENDING_LIMIT}건 있습니다. 운영진이 확인한 뒤 다시 시도해 주세요.`;
  }
  if (isApiError(error) && error.status === 400) return "입력한 내용을 다시 확인해 주세요.";
  return "후원 접수에 실패했습니다. 잠시 후 다시 시도해 주세요.";
};

// 로그인은 페이지를 떠나는 OAuth 리다이렉트라, 입력값과 단계를 sessionStorage에 남겨 돌아왔을 때 복원한다.
const saveDraft = (draft: DonationDraft) => {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // 저장소를 못 쓰는 환경(시크릿 창 등)에서는 복원만 포기한다.
  }
};

const takeDraft = (): DonationDraft | null => {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    sessionStorage.removeItem(DRAFT_KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as Partial<DonationDraft>;
    return { step: draft.step ?? "form", values: { ...INITIAL_VALUES, ...draft.values } };
  } catch {
    return null;
  }
};

/** 후원 3단계(정보 입력 → 송금 → 승인 대기)의 입력값·검증·접수·로그인 유도를 묶는다. */
const useDonationFlow = () => {
  const { isLoggedIn, isAuthPending } = useGuildManagement();
  const { isDemo } = useDemo();
  const createDonation = useCreateDonation();
  const [step, setStep] = useState<DonationStep>("form");
  const [values, setValues] = useState<DonationFormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isPayRequested, setIsPayRequested] = useState(false);

  useEffect(() => {
    const draft = takeDraft();
    if (!draft) return;
    setValues(draft.values);
    // 송금 단계에서 세션이 끊긴 사람은 이미 돈을 보냈을 수 있어 첫 단계로 되돌리지 않는다.
    setStep(draft.step);
  }, []);

  const errors = useMemo(() => validate(values), [values]);
  const visibleErrors = touched ? errors : {};

  const update = useCallback(
    <K extends keyof DonationFormValues>(key: K, value: DonationFormValues[K]) =>
      setValues((prev) => ({ ...prev, [key]: value })),
    []
  );

  const pickPreset = (amount: number) =>
    setValues((prev) => ({ ...prev, amount, isCustomAmount: false }));

  const pickCustom = () => setValues((prev) => ({ ...prev, amount: 0, isCustomAmount: true }));

  const changeCustomAmount = (input: string) => {
    const digits = input.replace(/[^0-9]/g, "").slice(0, AMOUNT_INPUT_DIGITS);
    update("amount", digits ? Number(digits) : 0);
  };

  const changeMessage = (input: string) => update("message", input.slice(0, DONATION_MESSAGE_MAX));
  const changeDisplayName = (input: string) =>
    update("displayName", input.slice(0, DONATION_NAME_MAX));
  const changeDepositorName = (input: string) =>
    update("depositorName", input.slice(0, DONATION_NAME_MAX));
  const changeAnonymous = (checked: boolean) => update("isAnonymous", checked);

  const goToPay = () => {
    setTouched(true);
    if (Object.keys(errors).length === 0) setIsPayRequested(true);
  };

  // 돈이 오가기 전에 로그인을 확인한다. 송금 뒤에 막히면 접수 없이 돈만 보낸 상태가 된다.
  useEffect(() => {
    if (!isPayRequested || isAuthPending) return;
    setIsPayRequested(false);
    if (Object.keys(errors).length > 0) return;
    // 데모는 로그인한 것처럼 보이지만 접수 요청이 막혀 있어 비로그인으로 다룬다.
    if (!isLoggedIn || isDemo) {
      setIsLoginOpen(true);
      return;
    }
    setSubmitError("");
    setStep("pay");
  }, [isPayRequested, isAuthPending, isLoggedIn, isDemo, errors]);

  const backToForm = () => {
    setSubmitError("");
    setStep("form");
  };

  const submit = () => {
    setSubmitError("");
    createDonation.mutate(
      {
        amount: values.amount,
        message: values.message.trim() || null,
        depositorName: values.depositorName.trim(),
        displayName: values.isAnonymous ? null : values.displayName.trim(),
        isAnonymous: values.isAnonymous,
      },
      {
        onSuccess: () => setStep("done"),
        onError: (error) => {
          if (isApiError(error) && error.status === 401) {
            setIsLoginOpen(true);
            return;
          }
          setSubmitError(submitErrorMessage(error));
        },
      }
    );
  };

  const restart = () => {
    setValues(INITIAL_VALUES);
    setTouched(false);
    setSubmitError("");
    setStep("form");
  };

  const closeLogin = useCallback(() => setIsLoginOpen(false), []);

  const login = () => {
    saveDraft({ step, values });
    saveLoginReturnPath("/donation");
    startDiscordLogin();
  };

  return {
    step,
    values,
    errors: visibleErrors,
    submitError,
    isSubmitting: createDonation.isPending,
    isLoginOpen,
    pickPreset,
    pickCustom,
    changeCustomAmount,
    changeMessage,
    changeDisplayName,
    changeDepositorName,
    changeAnonymous,
    goToPay,
    backToForm,
    submit,
    restart,
    closeLogin,
    login,
  };
};

export type DonationFlow = ReturnType<typeof useDonationFlow>;

export default useDonationFlow;
