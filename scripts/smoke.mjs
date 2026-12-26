// 煙霧測試：驗證 build 產出結構正確（先跑 npm run build）
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const dist = resolve(process.cwd(), 'dist');
const checks = [];
const ok = (name, cond) => checks.push([name, cond]);

ok('dist 存在', existsSync(dist));
const indexPath = resolve(dist, 'index.html');
ok('dist/index.html 存在', existsSync(indexPath));
const html = existsSync(indexPath) ? readFileSync(indexPath, 'utf-8') : '';
ok('index.html 含 #root', html.includes('id="root"'));
ok('index.html 以相對路徑引用 assets', /"\.\/assets\//.test(html));
const assetsDir = resolve(dist, 'assets');
ok('assets 目錄存在', existsSync(assetsDir));
if (existsSync(assetsDir)) {
  const files = readdirSync(assetsDir);
  ok('含 JS bundle', files.some((f) => f.endsWith('.js')));
  ok('含 CSS bundle', files.some((f) => f.endsWith('.css')));
}

let failed = 0;
for (const [name, cond] of checks) {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failed += 1;
}
if (failed > 0) {
  console.error(`SMOKE FAILED（${failed} 項）`);
  process.exit(1);
}
console.log('SMOKE OK');