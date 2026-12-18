import { useEffect, useState } from 'react';

/**
 * 요소의 현재 크기(px). 돌려주는 ref 콜백을 요소에 붙인다.
 * 요소가 사라졌다가 다시 생겨도(눈금자 끄고 켜기) 새 요소를 다시 잰다 (R-013).
 * ResizeObserver 가 없으면 0 을 돌려준다.
 */
export function useElementSize<T extends HTMLElement>(): [
  (el: T | null) => void,
  { width: number; height: number },
] {
  const [element, setElement] = useState<T | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height },
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  return [setElement, size];
}
