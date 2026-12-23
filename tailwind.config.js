const colors = require("./src/styles/colors");

/** @type {import('tailwindcss').Config} */
module.exports = {
  important: true, // SSR에서 스타일 충돌 방지
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors,
      fontFamily: {
        sans: ["Pretendard Variable", "Pretendard", "sans-serif"],
      },
      fontWeight: {
        light: "300",
        normal: "400",
        bold: "700",
      },
      borderWidth: {
        3: "3px",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        popIn: {
          "0%": { opacity: "0", transform: "translateY(-6px) scale(0.96)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        popOut: {
          "0%": { opacity: "1", transform: "translateY(0) scale(1)" },
          "100%": { opacity: "0", transform: "translateY(-6px) scale(0.96)" },
        },
        modalIn: {
          "0%": { opacity: "0", transform: "translateY(8px) scale(0.97)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        modalOut: {
          "0%": { opacity: "1", transform: "translateY(0) scale(1)" },
          "100%": { opacity: "0", transform: "translateY(8px) scale(0.97)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeOut: {
          "0%": { opacity: "1" },
          "100%": { opacity: "0" },
        },
        toastIn: {
          "0%": { opacity: "0", transform: "translateY(16px) scale(0.96)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        toastOut: {
          "0%": { opacity: "1", transform: "translateY(0) scale(1)" },
          "100%": { opacity: "0", transform: "translateY(10px) scale(0.98)" },
        },
        toastTimer: {
          "0%": { transform: "scaleX(1)" },
          "100%": { transform: "scaleX(0)" },
        },
        livePulse: {
          "0%": { boxShadow: `0 0 6px ${colors.liveRed}99, 0 0 0 0 ${colors.liveRed}80` },
          "70%": { boxShadow: `0 0 6px ${colors.liveRed}99, 0 0 0 6px ${colors.liveRed}00` },
          "100%": { boxShadow: `0 0 6px ${colors.liveRed}99, 0 0 0 0 ${colors.liveRed}00` },
        },
        // 알약 둘레로 번지는 물결 하나. 두 겹은 같은 물결을 시차를 두고 겹쳐 만든다(chipWaveLate).
        chipWave: {
          "0%": { boxShadow: `0 0 2px 0 ${colors.surface.accent}80` },
          "60%, 100%": { boxShadow: `0 0 6px 10px ${colors.surface.accent}00` },
        },
        // 원호를 -90deg(12시)에서 시작하게 둔 svg를 돌리므로 같은 각도에서 출발한다.
        ptrSpin: {
          "0%": { transform: "rotate(-90deg)" },
          "100%": { transform: "rotate(270deg)" },
        },
        accentPulse: {
          "0%": {
            boxShadow: `0 0 6px ${colors.surface.accentText}99, 0 0 0 0 ${colors.surface.accentText}80`,
          },
          "70%": {
            boxShadow: `0 0 6px ${colors.surface.accentText}99, 0 0 0 6px ${colors.surface.accentText}00`,
          },
          "100%": {
            boxShadow: `0 0 6px ${colors.surface.accentText}99, 0 0 0 0 ${colors.surface.accentText}00`,
          },
        },
      },
      animation: {
        livePulse: "livePulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        accentPulse: "accentPulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        ptrSpin: "ptrSpin 0.8s linear infinite",
        chipWave: "chipWave 2.6s cubic-bezier(0.22, 1, 0.36, 1) 3",
        chipWaveLate: "chipWave 2.6s cubic-bezier(0.22, 1, 0.36, 1) 0.35s 3",
        // 칩이 마이페이지로 날아오는 0.6초(global.css의 riot-link-pill)가 끝난 뒤에 말풍선을 띄운다.
        coachIn: "fadeUp 0.42s cubic-bezier(0.22, 1, 0.36, 1) 0.55s both",
        fadeUp: "fadeUp 0.42s cubic-bezier(0.22, 1, 0.36, 1) both",
        popIn: "popIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) both",
        popOut: "popOut 0.2s cubic-bezier(0.4, 0, 1, 1) forwards",
        modalIn: "modalIn 0.22s cubic-bezier(0.22, 1, 0.36, 1) both",
        modalOut: "modalOut 0.16s cubic-bezier(0.4, 0, 1, 1) forwards",
        fadeIn: "fadeIn 0.22s ease-out both",
        fadeOut: "fadeOut 0.16s ease-in forwards",
        toastIn: "toastIn 0.32s cubic-bezier(0.22, 1, 0.36, 1) both",
        toastOut: "toastOut 0.18s cubic-bezier(0.4, 0, 1, 1) forwards",
        // 길이는 안내마다 달라 --toast-ms로 받는다. important: true라 인라인 animationDuration은 먹지 않는다.
        toastTimer: "toastTimer var(--toast-ms, 4000ms) linear forwards",
      },
    },
  },
  plugins: [require("tailwind-scrollbar")],
};
