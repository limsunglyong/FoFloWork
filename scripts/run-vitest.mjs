/**
 * Vitest 실행 도우미 (npm test, npm run test:watch).
 *
 * Windows 에서 작업 폴더의 드라이브 문자가 소문자(d:\…)이면 Vitest 가 자기 자신을 두 번 불러와
 * 모든 시험 파일이 "Vitest failed to find the current suite"(no tests)로 실패한다.
 * (VS Code 터미널·일부 셸은 d:\… 로 시작한다.) 드라이브 문자를 대문자로 바꾼 폴더에서 Vitest 를 실행한다.
 */
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const cwd = process.cwd().replace(/^([a-z]):/, (_, drive) => `${drive.toUpperCase()}:`);
const bin = join(cwd, 'node_modules', 'vitest', 'vitest.mjs');
const result = spawnSync(process.execPath, [bin, ...process.argv.slice(2)], {
  cwd,
  stdio: 'inherit',
});
process.exit(result.status ?? 1);
