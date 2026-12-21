// Pages 函数用量合并回归测试（node tests/pages-usage.mjs）
// 根因：Pages 调用在 pagesFunctionsInvocationsAdaptiveGroups 独立数据集，
// 旧版只查 workersInvocationsAdaptive，Pages 项目整批漏计（面板几百、
// 官方超 10 万）。钉死：两数据集合并、pages-worker-- 防重复、
// Pages 拉不到时保留旧口径、count 兜底行可用。
import { mergeWorkersPages } from '../functions/_cf.js';
let fail = 0;
const eq = (got, want, msg) => { if (got !== want) { console.log(` ✗ ${msg}: ${got} != ${want}`); fail++; } else console.log(` ✓ ${msg}`); };
const w = (name, requests, errors = 0) => ({ dimensions: { scriptName: name }, sum: { requests, errors, subrequests: 0 }, quantiles: { cpuTimeP99: 1 } });

// 副号实况形状：Workers 数据集只有几百，Pages 三个节点九万多
let m = mergeWorkersPages([w('some-worker', 300)], [w('ge1', 96367, 9383), w('xt1', 6174), w('ew1', 3229)]);
eq(m.requests, 106070, '总请求 = Workers + Pages');
eq(m.pagesRequests, 105770, 'Pages 单列');
eq(m.errors, 9383, '错误合并');
eq(m.scripts.ge1.pages, true, 'ge1 标 Pages');
eq(m.scripts['some-worker'].pages, false, '纯 Worker 不标 Pages');

// workers 数据集混有 pages-worker-- 行时不重复计数
m = mergeWorkersPages([w('pages-worker--ge1-production', 96367), w('a', 10)], [w('ge1', 96367)]);
eq(m.requests, 96377, 'pages-worker-- 与 Pages 数据集不重复');

// Pages 拉不到（null）：保留旧口径照计，由上层标 pagesError
m = mergeWorkersPages([w('pages-worker--ge1-production', 500), w('a', 10)], null);
eq(m.requests, 510, 'Pages 拉不到时旧口径照计');
eq(m.pagesRequests, 500, 'Pages 拉不到时单列旧口径');

// count 兜底行（sum 字段不可用时）
m = mergeWorkersPages([], [{ dimensions: { scriptName: 'ge1' }, count: 12345 }]);
eq(m.requests, 12345, 'count 兜底行计入');
eq(m.pagesRequests, 12345, 'count 兜底行单列');

if (fail) process.exit(1);
console.log('pages-usage 全过');
