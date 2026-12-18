/**
 * 질감 사진을 이음매 없이 반복되는 타일로 만든다 (R-020).
 *
 * 방법 — 가로·세로를 차례로 처리하는 오프셋 + 혼합:
 *   1. 원본 I 를 가로로 절반 밀어 O 를 만든다. O 는 가장자리가 원본 안쪽이라 가로로 이어 붙여도 매끈하고,
 *      대신 가운데에 이음매가 생긴다.
 *   2. 가장자리 근처는 O, 가운데는 I 를 쓰고 그 사이(band)를 부드럽게 섞는다.
 *      → 가장자리(I 의 이음매)도 가운데(O 의 이음매)도 드러나지 않는다.
 *   3. 같은 일을 세로로 한 번 더 한다.
 * 두 그림을 섞으면 무늬가 흐려지므로(대비 감소) 평균을 기준으로 진폭을 보정해 질감의 거칠기를 유지한다.
 */

/** 섞는 구간 — 가장자리에서 이 비율(가로·세로 길이 기준)만큼 안쪽까지 */
export const SEAMLESS_BAND = 0.3;

/** 처리할 타일의 최대 변 길이(px). 원본이 더 크면 비율을 유지해 줄인다 */
export const MAX_TILE_SIDE = 1024;

/** 원본 크기 → 타일 크기 (비율 유지, 긴 변이 maxSide 이하, 최소 2px) */
export function fitTileSize(
  width: number,
  height: number,
  maxSide = MAX_TILE_SIDE,
): { width: number; height: number } {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return {
    width: Math.max(2, Math.round(width * scale)),
    height: Math.max(2, Math.round(height * scale)),
  };
}

const smoothstep = (t: number) => t * t * (3 - 2 * t);

/** 가장자리 0 → 안쪽 1 로 바뀌는 섞기 비율 (길이 n, 위치 i) */
function edgeWeights(n: number, band: number): Float32Array {
  const w = new Float32Array(n);
  const span = Math.max(1, n * band);
  for (let i = 0; i < n; i++) {
    const d = Math.min(i + 0.5, n - i - 0.5) / span;
    w[i] = smoothstep(Math.min(1, Math.max(0, d)));
  }
  return w;
}

/** 채널(R·G·B)별 평균 */
function channelMeans(data: Uint8ClampedArray): [number, number, number] {
  let r = 0;
  let g = 0;
  let b = 0;
  const count = data.length / 4;
  for (let i = 0; i < data.length; i += 4) {
    r += data[i]!;
    g += data[i + 1]!;
    b += data[i + 2]!;
  }
  return [r / count, g / count, b / count];
}

/** 한 방향(가로 또는 세로) 처리 */
function blendAxis(
  src: Uint8ClampedArray,
  width: number,
  height: number,
  axis: 'x' | 'y',
  band: number,
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src.length);
  const n = axis === 'x' ? width : height;
  const half = Math.floor(n / 2);
  const weights = edgeWeights(n, band);
  const mean = channelMeans(src);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const pos = axis === 'x' ? x : y;
      const shifted = (pos + half) % n;
      const j = axis === 'x' ? (y * width + shifted) * 4 : (shifted * width + x) * 4;
      const m = weights[pos]!;
      // 진폭 보정 — 섞인 정도에 따라 평균에서 떨어진 양을 다시 키운다 (m 이 0 또는 1이면 1)
      const gain = 1 / Math.sqrt(m * m + (1 - m) * (1 - m));
      for (let c = 0; c < 3; c++) {
        const mc = mean[c]!;
        const mixed = m * (src[i + c]! - mc) + (1 - m) * (src[j + c]! - mc);
        out[i + c] = mc + mixed * gain;
      }
      out[i + 3] = 255;
    }
  }
  return out;
}

/**
 * RGBA 픽셀 배열을 이음매 없는 타일로 바꾼 새 배열을 돌려준다 (원본은 그대로).
 * 결과를 가로·세로로 이어 붙이면 경계에서 이웃 픽셀이 원본에서도 이웃이던 픽셀이 된다.
 */
export function makeSeamless(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  band = SEAMLESS_BAND,
): Uint8ClampedArray {
  if (data.length !== width * height * 4) {
    throw new Error(`픽셀 수가 크기와 맞지 않음: ${data.length} ≠ ${width}×${height}×4`);
  }
  const horizontal = blendAxis(data, width, height, 'x', band);
  return blendAxis(horizontal, width, height, 'y', band);
}
