import { describe, expect, it } from 'vitest';
import { APP_NAME, formatVersion } from '../../src/app/appInfo';

describe('appInfo', () => {
  it('앱 이름은 FoFloWork 이다', () => {
    expect(APP_NAME).toBe('FoFloWork');
  });

  it('버전 앞에 v 를 붙인다 (이미 있으면 그대로)', () => {
    expect(formatVersion('0.0.1')).toBe('v0.0.1');
    expect(formatVersion('v1.2.3')).toBe('v1.2.3');
    expect(formatVersion(' 0.1.0 ')).toBe('v0.1.0');
  });
});
