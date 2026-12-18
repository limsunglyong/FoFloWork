export type RulerTick = { world: number; pos: number };

/**
 * 눈금자 눈금 계산 (프로토타입 getRulerTicks 와 같은 규칙).
 * - 큰 눈금 간격: 확대 0.55 미만 200, 1.8 초과 50, 그 외 100 (캔버스 좌표 기준)
 * - 작은 눈금: 큰 눈금 간격의 1/5
 * @param offset 뷰포트 이동량(px) — viewport.x 또는 viewport.y
 * @param zoom 확대 배율
 * @param lengthPx 눈금자 길이(px)
 */
export function getRulerTicks(
  offset: number,
  zoom: number,
  lengthPx: number,
): { majors: RulerTick[]; minors: RulerTick[]; majorStep: number } {
  const z = zoom > 0 ? zoom : 1;
  const majorStep = z < 0.55 ? 200 : z > 1.8 ? 50 : 100;
  const minorStep = majorStep / 5;
  const startMinor = Math.floor(-offset / z / minorStep) * minorStep;
  const endMinor = Math.ceil((lengthPx - offset) / z / minorStep) * minorStep;
  const majors: RulerTick[] = [];
  const minors: RulerTick[] = [];
  for (let w = startMinor; w <= endMinor; w += minorStep) {
    const pos = w * z + offset;
    if (pos < -20 || pos > lengthPx + 20) continue;
    const world = Math.round(w);
    (world % majorStep === 0 ? majors : minors).push({ world, pos });
  }
  return { majors, minors, majorStep };
}
