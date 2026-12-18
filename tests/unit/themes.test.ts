import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEFAULT_THEME, THEMES, applyTheme, isThemeId } from '../../src/styles/themes';

// Vitest 는 항상 프로젝트 루트에서 실행된다 (package.json 의 npm test)
const ROOT = process.cwd();
const SRC = join(ROOT, 'src');
const THEME_DIR = join(SRC, 'styles', 'themes');

function read(path: string): string {
  return readFileSync(path, 'utf-8');
}

/** CSS 에서 선언된 --fo-* 변수 이름 목록 */
function declaredVars(css: string): string[] {
  return [...css.matchAll(/(--fo-[a-z0-9-]+)\s*:/g)].map((m) => m[1]!).sort();
}

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? listFiles(full) : [full];
  });
}

const themeFiles = readdirSync(THEME_DIR).filter((f) => f.endsWith('.css'));

describe('색상 테마', () => {
  it('THEMES 목록과 테마 CSS 파일이 1:1로 일치한다', () => {
    const fileIds = themeFiles.map((f) => f.replace(/\.css$/, '')).sort();
    const listIds = THEMES.map((t) => t.id).sort();
    expect(fileIds).toEqual(listIds);
  });

  it('모든 테마 파일이 index.css 에서 불러와진다', () => {
    const indexCss = read(join(SRC, 'index.css'));
    for (const file of themeFiles) {
      expect(indexCss).toContain(`./styles/themes/${file}`);
    }
  });

  it('모든 테마가 같은 --fo-* 변수 목록을 가진다', () => {
    const base = declaredVars(read(join(THEME_DIR, `${DEFAULT_THEME}.css`)));
    expect(base.length).toBeGreaterThan(40);
    for (const file of themeFiles) {
      expect(declaredVars(read(join(THEME_DIR, file))), file).toEqual(base);
    }
  });

  it('tokens.css·index.css 가 참조하는 --fo-* 변수는 모두 테마에 정의되어 있다', () => {
    const defined = new Set(declaredVars(read(join(THEME_DIR, `${DEFAULT_THEME}.css`))));
    const used = ['styles/tokens.css', 'index.css'].flatMap((p) =>
      [...read(join(SRC, p)).matchAll(/var\((--fo-[a-z0-9-]+)\)/g)].map((m) => m[1]!),
    );
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter((v) => !defined.has(v))).toEqual([]);
  });

  it('테마 파일 밖의 src 코드에는 색상 값(hex·rgb·hsl)을 직접 쓰지 않는다', () => {
    const colorPattern = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(/;
    const offenders = listFiles(SRC)
      .filter((f) => /\.(css|ts|tsx)$/.test(f))
      .filter((f) => !f.startsWith(THEME_DIR + sep))
      .flatMap((f) =>
        read(f)
          .split('\n')
          .map((line, i) => ({ line, at: `${relative(ROOT, f)}:${i + 1}` }))
          .filter(({ line }) => colorPattern.test(line))
          .map(({ at, line }) => `${at}  ${line.trim()}`),
      );
    expect(offenders).toEqual([]);
  });

  it('applyTheme 은 data-theme 을 바꾸고, 모르는 값이면 기본 테마를 쓴다', () => {
    const el = document.createElement('html');
    expect(applyTheme('classic', el)).toBe('classic');
    expect(el.dataset.theme).toBe('classic');
    expect(applyTheme('없는테마', el)).toBe(DEFAULT_THEME);
    expect(el.dataset.theme).toBe(DEFAULT_THEME);
    expect(isThemeId('dahlia')).toBe(true);
  });
});
