import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DONATION_AMOUNT_MAX,
  DONATION_AMOUNT_MIN,
  DONATION_MESSAGE_MAX,
  DONATION_NAME_MAX,
  DONATION_PENDING_LIMIT,
} from "@/data/types/donation";
import { DEMO_USER_ID } from "@/demo/demoMode";
import useGuildManagement from "@/hooks/auth/useGuildManagement";
import useDemo from "@/hooks/demo/useDemo";
import useCreateDonation from "@/hooks/donation/useCreateDonation";
import { isApiError } from "@/services/apiError";
import { startDiscordLoginFrom } from "@/utils/discordLogin";
import { clearDonationDraft, DONATION_DRAFT_KEY } from "@/utils/donationDraft";

export type DonationStep = "form" | "pay" | "done";

export interface DonationFormValues {
  amount: number;
  isCustomAmount: boolean;
  /** 금액 칸에 숫자가 아닌 글자가 섞였을 때만 적힌 그대로 둔다. 조용히 지우면 `1.5`가 15가 된다. */
  amountText: string;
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
  /** 작성한 사람. 로그인하지 않고 쓴 값은 null이다. */
  userId: string | null;
}

const AMOUNT_INPUT_DIGITS = 9;
const AMOUNT_TEXT_MAX = 20;

const INITIAL_VALUES: DonationFormValues = {
  amount: 5000,
  isCustomAmount: false,
  amountText: "",
  message: "",
  displayName: "",
  depositorName: "",
  isAnonymous: false,
};

const validate = (values: DonationFormValues): DonationFormErrors => {
  const errors: DonationFormErrors = {};
  if (values.amountText) {
    errors.amount = "금액은 숫자로만 입력해 주세요. (예: 5000)";
  } else if (values.amount < DONATION_AMOUNT_MIN || values.amount > DONATION_AMOUNT_MAX) {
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
  // 응답만 못 받았을 수 있어 실패했다고 단정하지 않는다. 서버는 같은 후원이 두 번 와도 걸러 내지 않는다.
  if (isApiError(error) && error.isNetworkError) {
    return "연결이 끊겨 접수됐는지 확인하지 못했습니다. 이미 접수됐을 수 있으니 송금은 다시 하지 마세요. 다시 누르면 두 번 접수될 수 있으니 디스코드로 먼저 문의해 주세요.";
  }
  return "후원 접수에 실패했습니다. 잠시 후 다시 시도해 주세요.";
};

// 은행 앱에 다녀오는 사이 휴대폰이 페이지를 다시 불러오거나 로그인하러 떠나도 이어 가도록 입력값과 단계를 남긴다.
const saveDraft = (draft: DonationDraft) => {
  try {
    sessionStorage.setItem(DONATION_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // 저장소를 못 쓰는 환경(시크릿 창 등)에서는 복원만 포기한다.
  }
};

const readDraft = (): DonationDraft | null => {
  try {
    const raw = sessionStorage.getItem(DONATION_DRAFT_KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as Partial<DonationDraft>;
    return {
      step: draft.step ?? "form",
      values: { ...INITIAL_VALUES, ...draft.values },
      userId: draft.userId ?? null,
    };
  } catch {
    return null;
  }
};

/** 후원 3단계(정보 입력 → 송금 → 승인 대기)의 입력값·검증·접수·로그인 유도를 묶는다. */
const useDonationFlow = () => {
  const { isLoggedIn, isAuthPending, isAuthError, userId } = useGuildManagement();
  const { isDemo } = useDemo();
  const createDonation = useCreateDonation();
  const [step, setStep] = useState<DonationStep>("form");
  const [values, setValues] = useState<DonationFormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isPayRequested, setIsPayRequested] = useState(false);

  const [isDraftRead, setIsDraftRead] = useState(false);
  /** 송금 단계였지만 로그인을 아직 확인하지 못해 첫 단계를 보여 주는 중 */
  const [isPayHeld, setIsPayHeld] = useState(false);
  const [draftOwner, setDraftOwner] = useState<string | null>(null);

  // isDemo로 보면 안 된다. 로그인하러 떠날 때 데모가 먼저 꺼지고 데모 계정 정보는 잠시 남는다.
  const writerId = userId && userId !== DEMO_USER_ID ? userId : null;
  const isOthersDraft = !!draftOwner && !!writerId && draftOwner !== writerId;

  useEffect(() => {
    const draft = readDraft();
    setIsDraftRead(true);
    if (!draft) return;
    setValues(draft.values);
    setDraftOwner(draft.userId);
    // 이미 돈을 보냈을 수 있어 송금 단계로 되돌리되, 로그인 확인은 다시 거친다.
    if (draft.step !== "pay") return;
    setIsPayHeld(true);
    setIsPayRequested(true);
  }, []);

  // 세션이 끊겨 writerId가 사라져도 누가 쓴 값인지는 남긴다.
  useEffect(() => {
    if (!isDraftRead || isAuthPending || !writerId) return;
    setDraftOwner(writerId);
    if (!isOthersDraft) return;
    setValues(INITIAL_VALUES);
    setStep("form");
    setIsPayHeld(false);
    setIsPayRequested(false);
  }, [isDraftRead, isAuthPending, writerId, isOthersDraft]);

  useEffect(() => {
    // 되살리기 전에 저장하면 남겨 둔 값을 빈 값으로 덮어쓴다.
    if (!isDraftRead) return;
    if (step === "done" || values === INITIAL_VALUES) clearDonationDraft();
    else saveDraft({ step: isPayHeld ? "pay" : step, values, userId: draftOwner });
  }, [isDraftRead, step, isPayHeld, values, draftOwner]);

  const errors = useMemo(() => validate(values), [values]);
  const visibleErrors: DonationFormErrors = useMemo(() => {
    if (touched) return errors;
    return values.amountText ? { amount: errors.amount } : {};
  }, [touched, errors, values.amountText]);

  const update = useCallback(
    <K extends keyof DonationFormValues>(key: K, value: DonationFormValues[K]) =>
      setValues((prev) => ({ ...prev, [key]: value })),
    []
  );

  const pickPreset = (amount: number) =>
    setValues((prev) => ({ ...prev, amount, isCustomAmount: false, amountText: "" }));

  const pickCustom = () =>
    setValues((prev) => ({ ...prev, amount: 0, isCustomAmount: true, amountText: "" }));

  const changeCustomAmount = (input: string) => {
    const compact = input.replace(/[,\s원]/g, "");
    const isNumeric = /^\d*$/.test(compact);
    setValues((prev) => ({
      ...prev,
      amount: isNumeric ? Number(compact.slice(0, AMOUNT_INPUT_DIGITS)) : 0,
      amountText: isNumeric ? "" : input.slice(0, AMOUNT_TEXT_MAX),
    }));
  };

  const changeMessage = (input: string) => update("message", input.slice(0, DONATION_MESSAGE_MAX));
  const changeDisplayName = (input: string) =>
    update("displayName", input.slice(0, DONATION_NAME_MAX));
  const changeDepositorName = (input: string) =>
    update("depositorName", input.slice(0, DONATION_NAME_MAX));
  const changeAnonymous = (checked: boolean) => update("isAnonymous", checked);

  const goToPay = () => {
    setTouched(true);
    setSubmitError("");
    if (Object.keys(errors).length === 0) setIsPayRequested(true);
  };

  // 돈이 오가기 전에 로그인을 확인한다. 송금 뒤에 막히면 접수 없이 돈만 보낸 상태가 된다.
  useEffect(() => {
    if (!isPayRequested || isAuthPending || isOthersDraft) return;
    setIsPayRequested(false);
    if (Object.keys(errors).length > 0) return;
    if (!isLoggedIn && isAuthError) {
      setSubmitError(
        "로그인 상태를 확인하지 못했습니다. 화면 위의 '로그인 다시 확인'을 누른 뒤 다시 시도해 주세요."
      );
      return;
    }
    // 데모는 로그인한 것처럼 보이지만 접수 요청이 막혀 있어 비로그인으로 다룬다.
    if (!isLoggedIn || isDemo) {
      setIsLoginOpen(true);
      return;
    }
    setSubmitError("");
    setIsPayHeld(false);
    setStep("pay");
  }, [isPayRequested, isAuthPending, isOthersDraft, isAuthError, isLoggedIn, isDemo, errors]);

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
    startDiscordLoginFrom("/donation");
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
