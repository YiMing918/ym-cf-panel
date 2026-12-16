// ym-cf-panel 版本一致性回归测试（node tests/version-sync.mjs）
// 页脚版本与 package.json 都曾漏跟版（页脚 v4.0.17 / package 4.0.19 /
// release v4.0.20 三处不一致被全量检查揪出）。钉死两处必须一致。
import { readFileSync } from 'node:fs';
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const m = html.match(/YM CF 面板 v([0-9]+\.[0-9]+\.[0-9]+)/);
if (!m) { console.log(' ✗ index.html 里找不到页脚版本'); process.exit(1); }
if (m[1] !== pkg.version) { console.log(` ✗ 页脚 v${m[1]} != package.json ${pkg.version}`); process.exit(1); }
console.log(` ✓ 页脚版本与 package.json 一致（v${pkg.version}）`);
