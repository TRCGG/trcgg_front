interface Props {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  ariaLabel?: string;
}

const EASE = "duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

// 누르는 동안 손잡이가 4px 늘어나는데, 켜진 쪽에서는 오른쪽 끝을 고정하려고 이동 거리를 그만큼 줄인다.
const KNOB_ON = "translate-x-[18px] bg-white group-active:w-5 group-active:translate-x-[14px]";
const KNOB_OFF = "translate-x-0 bg-surface-muted group-active:w-5";

const ToggleSwitch = ({ checked, onChange, disabled = false, ariaLabel }: Props) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    disabled={disabled}
    onClick={onChange}
    className={`group relative h-[22px] w-10 shrink-0 rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surface-accentText/60 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card disabled:cursor-not-allowed disabled:opacity-50 ${EASE} ${
      checked
        ? "border-surface-accent bg-surface-accent enabled:hover:border-surface-accentHover enabled:hover:bg-surface-accentHover"
        : "border-surface-chipBorder bg-surface-chip enabled:hover:border-surface-hoverBorder"
    }`}
  >
    <span
      aria-hidden="true"
      className={`absolute left-[2px] top-[2px] h-4 w-4 rounded-full shadow-[0_1px_3px_theme(colors.black/0.45)] transition-[transform,width,background-color] ${EASE} ${
        checked ? KNOB_ON : KNOB_OFF
      }`}
    />
  </button>
);

export default ToggleSwitch;
