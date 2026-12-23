// 크기(패딩)는 놓이는 자리마다 달라 호출부에서 붙인다.
export const BTN_BASE = "rounded text-sm disabled:cursor-default disabled:opacity-40";
export const BTN_CANCEL = `${BTN_BASE} border border-surface-chipBorder bg-surface-field text-landing-body transition-colors hover:border-surface-hoverBorder`;
export const BTN_NEUTRAL = `${BTN_BASE} border border-surface-chipBorder bg-surface-field text-primary1 transition-colors hover:border-surface-hoverBorder`;
export const BTN_PRIMARY = `${BTN_BASE} bg-landing-gold font-bold text-board-onGold`;
export const BTN_DANGER = `${BTN_BASE} bg-board-danger font-bold text-white`;
export const BTN_DANGER_OUTLINE = `${BTN_BASE} border border-board-dangerOutline bg-transparent text-board-dangerText`;
