import { useState } from "react";
import { CompetitionPosition, CompetitionSubPosition } from "@/data/types/competition";
import { RiotLinkPositions } from "@/data/types/me";
import useUpdatePositions from "@/hooks/me/useUpdatePositions";
import type { ShowToast } from "@/hooks/common/useToastMessage";

const sameSubs = (a: CompetitionSubPosition[], b: CompetitionSubPosition[]) =>
  a.length === b.length && a.every((position) => b.includes(position));

/** 마이페이지 포지션 카드의 보기/편집 전환과 저장. 규칙은 대회 신청서(apply.tsx)와 같다. */
const usePositionEditor = (saved: RiotLinkPositions | null, notify: ShowToast) => {
  const updatePositions = useUpdatePositions();
  const [draft, setDraft] = useState<RiotLinkPositions | null>(null);
  const isEditing = draft !== null;

  const isDirty =
    !!draft &&
    !!saved &&
    (draft.mainPosition !== saved.mainPosition ||
      !sameSubs(draft.subPositions, saved.subPositions));

  const startEdit = () => {
    if (saved) setDraft(saved);
  };

  const cancelEdit = () => setDraft(null);

  const pickMain = (position: CompetitionPosition) =>
    setDraft(
      (prev) =>
        prev && {
          mainPosition: position,
          subPositions: prev.subPositions.filter((item) => item !== position),
        }
    );

  const toggleSub = (position: CompetitionSubPosition) =>
    setDraft((prev) => {
      if (!prev) return prev;
      const { subPositions } = prev;
      if (subPositions.includes(position)) {
        return { ...prev, subPositions: subPositions.filter((item) => item !== position) };
      }
      if (position === "ALL") return { ...prev, subPositions: ["ALL"] };
      return {
        ...prev,
        subPositions: [...subPositions.filter((item) => item !== "ALL"), position],
      };
    });

  const save = () => {
    if (!draft || !isDirty) return;
    updatePositions.mutate(draft, {
      onSuccess: () => {
        setDraft(null);
        notify("포지션을 저장했습니다.");
      },
      onError: () =>
        notify("포지션을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.", { tone: "error" }),
    });
  };

  return {
    draft,
    isEditing,
    canSave: isDirty && !updatePositions.isPending,
    isSaving: updatePositions.isPending,
    startEdit,
    cancelEdit,
    pickMain,
    toggleSub,
    save,
  };
};

export type PositionEditor = ReturnType<typeof usePositionEditor>;

export default usePositionEditor;
