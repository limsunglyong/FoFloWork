import { describe, expect, it } from 'vitest';
import {
  BADGE_OPTIONS,
  BLOCK_KINDS,
  BLOCK_SPECS,
  EDGE_COLORS,
  PALETTE_GROUPS,
  SWATCHES,
  isSwatchKey,
} from '../../src/canvas/blockCatalog';
import {
  BLOCK_HEIGHT,
  BLOCK_WIDTH,
  createBlock,
  duplicateBlock,
  nextBlockId,
} from '../../src/canvas/blockFactory';
import {
  blockFill,
  blockText,
  boxBorderStyle,
  edgeColor,
  edgeMarkerId,
  swatchColor,
} from '../../src/canvas/colors';
import {
  createEdge,
  edgeData,
  edgeVisual,
  isValidConnection,
  updateEdgeData,
} from '../../src/canvas/edges';
import { getRulerTicks } from '../../src/canvas/rulerTicks';
import { SAMPLE_EDGES, SAMPLE_NODES } from '../../src/canvas/sampleFlow';
import {
  clampOpacity,
  DEFAULT_TEXTURE_OPACITY,
  MIN_TEXTURE_OPACITY,
  TEXTURE_SCALE,
  textureLayerStyle,
} from '../../src/canvas/texture';
import {
  buildTextureList,
  findTexture,
  textureLabel,
  TEXTURES,
} from '../../src/canvas/textureCatalog';
import { fitTileSize, makeSeamless } from '../../src/canvas/seamless';

describe('blockCatalog', () => {
  it('블록 11종이 팔레트 묶음에 정확히 한 번씩 들어 있다', () => {
    expect(BLOCK_KINDS).toHaveLength(11);
    const inGroups = PALETTE_GROUPS.flatMap((g) => g.kinds);
    expect([...inGroups].sort()).toEqual([...BLOCK_KINDS].sort());
  });

  it('모든 블록의 기본 색은 색상표에 있다', () => {
    for (const kind of BLOCK_KINDS) expect(isSwatchKey(BLOCK_SPECS[kind].defaultColor)).toBe(true);
    expect(isSwatchKey('pink')).toBe(false);
  });

  it('배지 선택지는 그 블록의 기본 배지를 포함한다', () => {
    for (const [kind, opt] of Object.entries(BADGE_OPTIONS)) {
      const spec = BLOCK_SPECS[kind as keyof typeof BLOCK_SPECS];
      expect(opt.options.map((o) => o.id)).toContain(spec.defaultBadge);
    }
  });

  it('색상표 6색, 화살표 색 6색', () => {
    expect(SWATCHES).toHaveLength(6);
    expect(EDGE_COLORS).toHaveLength(6);
  });
});

describe('colors — 테마 변수만 사용', () => {
  it('색상 키를 var(--fo-*) 로 바꾼다', () => {
    expect(swatchColor('teal')).toBe('var(--fo-swatch-teal)');
    expect(edgeColor('charcoal')).toBe('var(--fo-on-surface)');
    expect(edgeColor('amber')).toBe('var(--fo-swatch-amber)');
    expect(edgeMarkerId('indigo')).toBe('fo-arrow-indigo');
  });

  it('R-008 바탕·글자색은 블록 종류가 정하고 색상은 색조만 바꾼다', () => {
    // 예외 블록은 어떤 색이든 그 색을 섞은 바탕 — 색을 바꿔도 모양(옅은 바탕)이 유지된다
    expect(blockFill('alert', 'crimson')).toContain('var(--fo-swatch-crimson)');
    expect(blockFill('alert', 'teal')).toContain('var(--fo-swatch-teal)');
    expect(blockText('alert', 'teal')).toContain('var(--fo-swatch-teal)');
    // 다른 블록은 크림슨이어도 흰 바탕
    expect(blockFill('process', 'crimson')).toBe('var(--fo-surface-container-lowest)');
    expect(blockText('process', 'crimson')).toBe('var(--fo-on-surface)');
  });
});

describe('boxBorderStyle — 블록 테두리 (R-016)', () => {
  it('줄임 속성(border, borderTop 등) 없이 네 변을 각각 지정한다', () => {
    for (const kind of ['process', 'api', 'alert', 'parentflow', 'terminal'] as const) {
      const style = boxBorderStyle(kind, 'var(--fo-swatch-teal)') as Record<string, unknown>;
      expect(
        Object.keys(style).filter((k) =>
          /^border(Top|Right|Bottom|Left)?$|^border(Width|Style|Color)$/.test(k),
        ),
      ).toEqual([]);
      expect(Object.keys(style)).toHaveLength(12);
    }
  });

  it('일반 2px 실선, api 점선, 상위 순서도는 위쪽만 3px 점선', () => {
    expect(boxBorderStyle('process', 'c')).toMatchObject({
      borderTopWidth: 2,
      borderTopStyle: 'solid',
      borderLeftColor: 'c',
    });
    expect(boxBorderStyle('api', 'c')).toMatchObject({
      borderTopStyle: 'dashed',
      borderBottomStyle: 'dashed',
    });
    expect(boxBorderStyle('parentflow', 'c')).toMatchObject({
      borderTopWidth: 3,
      borderTopStyle: 'dashed',
      borderBottomWidth: 2,
      borderBottomStyle: 'solid',
    });
  });

  it('색상만 바꾸면 테두리 색만 달라진다', () => {
    const a = boxBorderStyle('process', 'x') as Record<string, unknown>;
    const b = boxBorderStyle('process', 'y') as Record<string, unknown>;
    const diff = Object.keys(a).filter((k) => a[k] !== b[k]);
    expect(diff.every((k) => k.endsWith('Color'))).toBe(true);
  });
});

describe('선 두께 (R-023)', () => {
  it('블록 테두리는 얇게 1px · 보통 2px · 굵게 3px, 상위 순서도 위쪽은 1px 더', () => {
    expect(boxBorderStyle('process', 'c', 'thin')).toMatchObject({ borderLeftWidth: 1 });
    expect(boxBorderStyle('process', 'c')).toMatchObject({ borderLeftWidth: 2 });
    expect(boxBorderStyle('process', 'c', 'thick')).toMatchObject({ borderLeftWidth: 3 });
    expect(boxBorderStyle('parentflow', 'c', 'thick')).toMatchObject({
      borderTopWidth: 4,
      borderLeftWidth: 3,
    });
  });

  it('화살표 두께는 단계별로 다르고, 선택하면 0.75 굵어진다', () => {
    const w = (weight: 'thin' | 'normal' | 'thick', sel = false) =>
      edgeVisual({ color: 'charcoal', dashed: false, path: 'smoothstep', weight }, sel).style
        .strokeWidth;
    expect(w('thin')).toBe(1.25);
    expect(w('normal')).toBe(1.75);
    expect(w('thick')).toBe(2.75);
    expect(w('thick', true)).toBe(3.5);
  });
});

describe('blockFactory', () => {
  it('duplicateBlock — 새 id, 내용 복사(설명·두께 포함), 오른쪽 아래 40px, 선택됨 (R-023)', () => {
    const source = {
      ...SAMPLE_NODES[4]!,
      selected: true,
      data: { ...SAMPLE_NODES[4]!.data, description: '설명', stroke: 'thick' as const },
    };
    const copy = duplicateBlock(source, SAMPLE_NODES);
    expect(copy.id).toBe(nextBlockId(SAMPLE_NODES));
    expect(copy.data).toEqual(source.data);
    expect(copy.data).not.toBe(source.data);
    expect(copy.position).toEqual({ x: source.position.x + 40, y: source.position.y + 40 });
    expect(copy.selected).toBe(true);
  });

  it('가장 큰 번호 다음 id 를 만든다', () => {
    expect(nextBlockId([])).toBe('n1');
    expect(nextBlockId([{ id: 'n2' }, { id: 'n9' }, { id: 'x5' }])).toBe('n10');
  });

  it('가운데 좌표에 맞춰 기본값으로 블록을 만든다', () => {
    const b = createBlock('database', [{ id: 'n3' }], { x: 500, y: 300 });
    expect(b).toMatchObject({
      id: 'n4',
      type: 'block',
      selected: true,
      position: { x: 500 - BLOCK_WIDTH / 2, y: 300 - BLOCK_HEIGHT / 2 },
      data: { kind: 'database', label: '새 저장소', badge: 'CLOUD', color: 'slate' },
    });
    expect(createBlock('process', [], { x: 0, y: 0 }).data.badge).toBeUndefined();
  });
});

describe('edges', () => {
  const conn = { source: 'n1', target: 'n2', sourceHandle: 'left', targetHandle: 'left' };

  it('새 화살표는 flow 형식, 현재 경로 종류·기본 색·실선', () => {
    const e = createEdge(conn, 'straight');
    expect(e).toMatchObject({ source: 'n1', target: 'n2', type: 'flow' });
    expect(e.data).toEqual({ color: 'charcoal', dashed: false, path: 'straight' });
  });

  it('R-010 어느 포트끼리도 이을 수 있고(왼쪽↔왼쪽), 같은 블록끼리는 막는다', () => {
    expect(isValidConnection(conn)).toBe(true);
    expect(isValidConnection({ source: 'n1', target: 'n1' })).toBe(false);
  });

  it('edgeVisual 은 색·점선·화살촉을 정하고, 선택되면 선을 굵게 한다', () => {
    const v = edgeVisual({ color: 'teal', dashed: true, path: 'smoothstep' }, false);
    expect(v.markerId).toBe('fo-arrow-teal');
    expect(v.style).toMatchObject({ stroke: 'var(--fo-swatch-teal)', strokeDasharray: '5 4' });
    const sel = edgeVisual(edgeData({ data: undefined }), true);
    expect(sel.style.strokeDasharray).toBeUndefined();
    expect(sel.style.strokeWidth).toBeGreaterThan(v.style.strokeWidth);
  });

  it('updateEdgeData 는 해당 화살표만 바꾼다', () => {
    const a = { ...createEdge(conn, 'smoothstep'), id: 'a' };
    const b = { ...createEdge(conn, 'smoothstep'), id: 'b' };
    const [na, nb] = updateEdgeData([a, b], 'a', { color: 'crimson' });
    expect(na?.data).toEqual({ color: 'crimson', dashed: false, path: 'smoothstep' });
    expect(nb).toBe(b);
  });
});

describe('getRulerTicks', () => {
  it('확대 배율에 따라 큰 눈금 간격을 바꾼다', () => {
    expect(getRulerTicks(0, 1, 500).majorStep).toBe(100);
    expect(getRulerTicks(0, 0.5, 500).majorStep).toBe(200);
    expect(getRulerTicks(0, 2, 500).majorStep).toBe(50);
  });

  it('이동·확대를 반영한 화면 위치를 계산한다', () => {
    const { majors, minors } = getRulerTicks(50, 1, 300);
    expect(majors.map((t) => t.world)).toEqual([0, 100, 200]);
    expect(majors[1]).toEqual({ world: 100, pos: 150 });
    expect(minors.every((t) => t.world % 100 !== 0 && t.world % 20 === 0)).toBe(true);
  });
});

describe('texture', () => {
  it('질감 타일은 확대에 맞춰 커지고 이동을 따라간다 (R-020)', () => {
    const s = textureLayerStyle({ width: 1024, height: 683 }, { x: 10, y: 20, zoom: 2 });
    expect(s.backgroundSize).toBe(
      `${(1024 * TEXTURE_SCALE * 2).toFixed(2)}px ${(683 * TEXTURE_SCALE * 2).toFixed(2)}px`,
    );
    expect(s.backgroundPosition).toBe('10.00px 20.00px');
  });

  it('불투명도는 허용 범위로 맞춘다', () => {
    expect(clampOpacity(2)).toBe(1);
    expect(clampOpacity(0)).toBe(MIN_TEXTURE_OPACITY);
    expect(clampOpacity(Number.NaN)).toBe(DEFAULT_TEXTURE_OPACITY);
    expect(clampOpacity(0.35)).toBe(0.35);
  });
});

describe('textureCatalog (R-020)', () => {
  it('파일 이름으로 화면 이름을 만든다', () => {
    expect(textureLabel('paper-2')).toBe('종이 2');
    expect(textureLabel('fabric-1')).toBe('천 1');
    expect(textureLabel('wood')).toBe('나무');
    expect(textureLabel('my texture!')).toBe('my texture!');
    expect(textureLabel('marble-3')).toBe('marble-3');
  });

  it('종류 순 → 번호 순으로 정렬하고 확장자를 뗀다', () => {
    const list = buildTextureList({
      '../../materials/wood-1.jpg': 'w1',
      '../../materials/paper-10.png': 'p10',
      '../../materials/zz.webp': 'z',
      '../../materials/paper-2.jpg': 'p2',
    });
    expect(list.map((t) => t.id)).toEqual(['paper-2', 'paper-10', 'wood-1', 'zz']);
    expect(list[0]).toEqual({ id: 'paper-2', label: '종이 2', url: 'p2' });
  });

  it('materials 폴더의 그림을 모두 모은다 (기본은 질감 없음)', () => {
    expect(TEXTURES.length).toBeGreaterThanOrEqual(7);
    expect(TEXTURES.every((t) => t.url.length > 0 && t.label.length > 0)).toBe(true);
    expect(findTexture(null)).toBeNull();
    expect(findTexture('paper-1')?.label).toBe('종이 1');
  });
});

describe('seamless (R-020)', () => {
  /** 가로로 0→255 로 밝아지는 그림 — 그대로 이어 붙이면 경계에서 크게 튄다 */
  function gradient(w: number, h: number): Uint8ClampedArray {
    const d = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        d[i] = Math.round((x / (w - 1)) * 255);
        d[i + 1] = Math.round((y / (h - 1)) * 255);
        d[i + 2] = 128;
        d[i + 3] = 255;
      }
    return d;
  }
  const at = (d: Uint8ClampedArray, w: number, x: number, y: number, c: number) =>
    d[(y * w + x) * 4 + c]!;

  it('가로·세로 경계의 이웃 픽셀 차이가 작아진다 (크기가 다른 그림도)', () => {
    for (const [w, h] of [
      [64, 64],
      [96, 48],
    ] as const) {
      const src = gradient(w, h);
      const out = makeSeamless(src, w, h);
      // 원본: 오른쪽 끝(255) → 왼쪽 끝(0)으로 튐
      expect(Math.abs(at(src, w, w - 1, 5, 0) - at(src, w, 0, 5, 0))).toBeGreaterThan(200);
      for (let y = 0; y < h; y += 7) {
        expect(Math.abs(at(out, w, w - 1, y, 0) - at(out, w, 0, y, 0))).toBeLessThan(12);
      }
      for (let x = 0; x < w; x += 7) {
        expect(Math.abs(at(out, w, x, h - 1, 1) - at(out, w, x, 0, 1))).toBeLessThan(12);
      }
      expect(at(out, w, 3, 3, 3)).toBe(255);
    }
  });

  it('원본은 바꾸지 않고, 크기가 맞지 않으면 알린다', () => {
    const src = gradient(8, 8);
    const copy = src.slice();
    makeSeamless(src, 8, 8);
    expect(src).toEqual(copy);
    expect(() => makeSeamless(src, 9, 8)).toThrow();
  });

  it('긴 변을 1024px 이하로, 비율은 유지한다', () => {
    expect(fitTileSize(1408, 1408)).toEqual({ width: 1024, height: 1024 });
    expect(fitTileSize(1536, 1024)).toEqual({ width: 1024, height: 683 });
    expect(fitTileSize(300, 200)).toEqual({ width: 300, height: 200 });
  });
});

describe('sampleFlow', () => {
  it('모든 화살표가 있는 블록을 포트 이름으로 잇는다', () => {
    const ids = new Set(SAMPLE_NODES.map((n) => n.id));
    for (const e of SAMPLE_EDGES) {
      expect(e.type).toBe('flow');
      expect(['top', 'bottom', 'left', 'right']).toContain(e.sourceHandle);
      expect(['top', 'bottom', 'left', 'right']).toContain(e.targetHandle);
      expect(ids.has(e.source)).toBe(true);
      expect(ids.has(e.target)).toBe(true);
    }
  });
});
