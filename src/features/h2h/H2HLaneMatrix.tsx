import React from "react";
import { H2HLaneMatrix as LaneMatrixData } from "@/data/types/h2h";
import { POSITIONS, POSITION_LABELS, v2MatrixCellBg, v2WinRateColor } from "./h2hHelpers";
import LaneIcon from "./LaneIcon";
import SectionCard from "./SectionCard";

interface Props {
  matrix: LaneMatrixData;
}

const H2HLaneMatrix = ({ matrix }: Props) => (
  <SectionCard title="라인 매트릭스" subtitle="세로 — 내 라인 / 가로 — 상대 라인">
    <div className="p-4">
      <div className="grid grid-cols-[32px_repeat(5,_1fr)] gap-1">
        {/* header row */}
        <div />
        {POSITIONS.map((p) => (
          <div key={p} className="flex flex-col items-center gap-0.5 py-1 px-0">
            <LaneIcon position={p} size={18} />
            <span className="text-[11px] text-surface-muted">{POSITION_LABELS[p]}</span>
          </div>
        ))}
        {/* body rows */}
        {POSITIONS.map((myL) => (
          <React.Fragment key={myL}>
            <div className="flex flex-col items-center justify-center gap-0.5">
              <LaneIcon position={myL} size={18} />
              <span className="text-[11px] text-surface-muted">{POSITION_LABELS[myL]}</span>
            </div>
            {POSITIONS.map((opL) => {
              const cell = matrix[myL]?.[opL] ?? { c: 0, w: 0 };
              const wr = cell.c > 0 ? Math.round((cell.w / cell.c) * 100) : 0;
              return (
                <div
                  key={opL}
                  className="flex aspect-square flex-col items-center justify-center rounded-md border border-surface-rowLine"
                  style={{ background: v2MatrixCellBg(cell.c, wr) }}
                >
                  {cell.c === 0 ? (
                    <span className="text-sm text-surface-muted">·</span>
                  ) : (
                    <>
                      <div
                        className="text-sm font-bold tabular-nums"
                        style={{ color: v2WinRateColor(wr) }}
                      >
                        {wr}%
                      </div>
                      <div className="text-[11px] text-surface-muted">
                        {cell.w}-{cell.c - cell.w}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2 text-[11px] text-surface-muted">
        <span>승률</span>
        <span className="inline-block w-4 h-2 bg-[theme(colors.redText/0.42)]" />
        <span>0%</span>
        <span className="inline-block w-4 h-2 bg-[theme(colors.primary2/0.18)]" />
        <span>50%</span>
        <span className="inline-block w-4 h-2 bg-[theme(colors.blueText/0.42)]" />
        <span>100%</span>
        <span className="ml-auto">색상 진하기 = 표본 수</span>
      </div>
    </div>
  </SectionCard>
);

export default H2HLaneMatrix;
