import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DONATION_AMOUNT_MAX,
  DONATION_AMOUNT_MIN,
  DONATION_MESSAGE_MAX,
  DONATION_NAME_MAX,
  DONATION_PENDING_LIMIT,
} from "@/data/types/donation";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import useCreateDonation from "@/hooks/donation/useCreateDonation";
import { isApiError } from "@/services/apiError";
import startDiscordLogin from "@/utils/discordLogin";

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

// 로그인은 페이지를 떠나는 OAuth 리다이렉트라, 입력값을 sessionStorage에 남겨 돌아왔을 때 복원한다.
const saveDraft = (values: DonationFormValues) => {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(values));
  } catch {
    // 저장소를 못 쓰는 환경(시크릿 창 등)에서는 복원만 포기한다.
  }
};

const takeDraft = (): DonationFormValues | null => {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    sessionStorage.removeItem(DRAFT_KEY);
    return raw ? { ...INITIAL_VALUES, ...(JSON.parse(raw) as Partial<DonationFormValues>) } : null;
  } catch {
    return null;
  }
};

/** 후원 3단계(정보 입력 → 송금 → 승인 대기)의 입력값·검증·접수·로그인 유도를 묶는다. */
const useDonationFlow = () => {
  const { isLoggedIn, isAuthPending } = useGuildManagement();
  const createDonation = useCreateDonation();
  const [step, setStep] = useState<DonationStep>("form");
  const [values, setValues] = useState<DonationFormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  useEffect(() => {
    const draft = takeDraft();
    if (draft) setValues(draft);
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

  // 돈이 오가기 전에 로그인을 확인한다. 송금 뒤에 막히면 접수 없이 돈만 보낸 상태가 된다.
  const goToPay = () => {
    setTouched(true);
    if (Object.keys(errors).length > 0) return;
    if (!isAuthPending && !isLoggedIn) {
      setIsLoginOpen(true);
      return;
    }
    setSubmitError("");
    setStep("pay");
  };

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
    saveDraft(values);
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
