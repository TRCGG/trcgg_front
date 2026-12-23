import {
  COMPETITION_POSITIONS,
  CompetitionPosition,
  CompetitionSubPosition,
} from "@/data/types/competition";

/** 연동 전에는 주포지션을 아직 고르지 않았을 수 있다. */
export interface PositionDraft {
  mainPosition: CompetitionPosition | null;
  subPositions: CompetitionSubPosition[];
}

// 주포지션 말고 나머지 넷을 모두 고르면 "전체"와 같은 뜻이라 ALL 하나로 합친다.
const collapseToAll = <T extends PositionDraft>(draft: T): T => {
  const { mainPosition, subPositions } = draft;
  if (!mainPosition) return draft;
  const others = COMPETITION_POSITIONS.filter((position) => position !== mainPosition);
  return others.every((position) => subPositions.includes(position))
    ? { ...draft, subPositions: ["ALL"] }
    : draft;
};

// 규칙은 대회 신청서(apply.tsx)·백엔드 검증과 같다: 부포지션은 주포지션과 겹치지 않고, ALL은 단독으로만.
export const pickMainPosition = <T extends PositionDraft>(
  draft: T,
  position: CompetitionPosition
): T =>
  collapseToAll({
    ...draft,
    mainPosition: position,
    subPositions: draft.subPositions.filter((item) => item !== position),
  });

export const toggleSubPosition = <T extends PositionDraft>(
  draft: T,
  position: CompetitionSubPosition
): T => {
  const { subPositions } = draft;
  if (subPositions.includes(position)) {
    return { ...draft, subPositions: subPositions.filter((item) => item !== position) };
  }
  if (position === "ALL") return { ...draft, subPositions: ["ALL"] };
  return collapseToAll({
    ...draft,
    subPositions: [...subPositions.filter((item) => item !== "ALL"), position],
  });
};
