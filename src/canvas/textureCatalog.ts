/**
 * 배경 질감 목록 (R-020).
 * 저장소 루트의 `materials/` 폴더에 있는 그림(jpg·jpeg·png·webp)을 빌드할 때 자동으로 모은다.
 * 새 질감은 그 폴더에 파일을 넣기만 하면 된다. 크기·비율이 달라도 된다 (textureTile.ts 가 타일로 맞춤).
 * 이름 규칙: `<종류>-<번호>.<확장자>` (예: paper-2.jpg → '종이 2'). 모르는 종류는 파일 이름을 그대로 쓴다.
 */

export type TextureInfo = {
  /** 파일 이름에서 확장자를 뺀 것 (예: 'paper-2') */
  id: string;
  /** 화면에 보이는 이름 (예: '종이 2') */
  label: string;
  /** 원본 그림 주소 */
  url: string;
};

/** 알려진 종류와 화면 이름 — 이 순서대로 목록에 놓는다 */
const CATEGORIES: readonly (readonly [string, string])[] = [
  ['paper', '종이'],
  ['fabric', '천'],
  ['linen', '리넨'],
  ['wood', '나무'],
  ['metal', '금속'],
  ['stone', '돌'],
  ['concrete', '콘크리트'],
  ['leather', '가죽'],
];

const NAME_RE = /^([a-z]+)(?:[-_ ]?(\d+))?$/i;

/** 파일 이름(확장자 제외) → 화면 이름 */
export function textureLabel(id: string): string {
  const m = NAME_RE.exec(id);
  if (!m) return id;
  const found = CATEGORIES.find(([key]) => key === m[1]!.toLowerCase());
  if (!found) return id;
  return m[2] ? `${found[1]} ${Number(m[2])}` : found[1];
}

function sortKey(id: string): [number, number, string] {
  const m = NAME_RE.exec(id);
  const cat = m ? CATEGORIES.findIndex(([key]) => key === m[1]!.toLowerCase()) : -1;
  return [cat < 0 ? CATEGORIES.length : cat, m?.[2] ? Number(m[2]) : 0, id];
}

/** `{ 경로: 주소 }` → 정렬된 질감 목록 (종류 순 → 번호 순 → 이름 순) */
export function buildTextureList(files: Record<string, string>): TextureInfo[] {
  return Object.entries(files)
    .map(([path, url]) => {
      const file = path.split('/').pop() ?? path;
      const id = file.replace(/\.[^.]+$/, '');
      return { id, label: textureLabel(id), url };
    })
    .sort((a, b) => {
      const [ca, na, ia] = sortKey(a.id);
      const [cb, nb, ib] = sortKey(b.id);
      return ca - cb || na - nb || ia.localeCompare(ib);
    });
}

const FILES = import.meta.glob<string>('../../materials/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const TEXTURES: readonly TextureInfo[] = buildTextureList(FILES);

export function findTexture(id: string | null): TextureInfo | null {
  return (id && TEXTURES.find((t) => t.id === id)) || null;
}
