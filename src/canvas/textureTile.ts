import { useEffect, useState } from 'react';
import { fitTileSize, makeSeamless } from './seamless';

/** 이음매 없이 만든 질감 타일 */
export type TextureTile = { url: string; width: number; height: number };

const cache = new Map<string, Promise<TextureTile>>();

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`질감 그림을 불러오지 못함: ${url}`));
    img.src = url;
  });
}

async function buildTile(url: string): Promise<TextureTile> {
  const img = await loadImage(url);
  const { width, height } = fitTileSize(img.naturalWidth, img.naturalHeight);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('캔버스를 만들 수 없음');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, width, height);
  pixels.data.set(makeSeamless(pixels.data, width, height));
  ctx.putImageData(pixels, 0, 0);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('타일 저장 실패'))), 'image/png'),
  );
  return { url: URL.createObjectURL(blob), width, height };
}

/** 원본 그림 주소 → 이음매 없는 타일 (한 번 만든 것은 다시 쓴다) */
export function loadTextureTile(url: string): Promise<TextureTile> {
  let tile = cache.get(url);
  if (!tile) {
    tile = buildTile(url);
    tile.catch(() => cache.delete(url));
    cache.set(url, tile);
  }
  return tile;
}

/** 선택한 질감의 타일 — 준비되기 전이나 선택 안 함이면 null */
export function useTextureTile(url: string | null): TextureTile | null {
  const [state, setState] = useState<{ url: string; tile: TextureTile } | null>(null);

  useEffect(() => {
    if (!url) return;
    let alive = true;
    loadTextureTile(url).then(
      (tile) => alive && setState({ url, tile }),
      (err: unknown) => console.error(err),
    );
    return () => {
      alive = false;
    };
  }, [url]);

  return url && state?.url === url ? state.tile : null;
}
