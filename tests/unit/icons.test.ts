import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ICONS, isIconName } from '../../src/app/icons';

const ROOT = process.cwd();

describe('아이콘 — Lucide React 만 사용 (R-017)', () => {
  it('아이콘 목록은 모두 Lucide 컴포넌트다', () => {
    for (const [name, Icon] of Object.entries(ICONS)) {
      expect(Icon, name).toBeTruthy();
      expect(typeof Icon === 'function' || typeof Icon === 'object', name).toBe(true);
    }
    expect(isIconName('undo')).toBe(true);
    expect(isIconName('toString')).toBe(false);
  });

  it('Material Symbols 아이콘 글꼴을 더 이상 쓰지 않는다', () => {
    expect(readFileSync(join(ROOT, 'index.html'), 'utf8')).not.toMatch(
      /Material\+Symbols|material-symbols/i,
    );
    expect(readFileSync(join(ROOT, 'src/index.css'), 'utf8')).not.toMatch(/material-symbols/);
  });
});
