#!/usr/bin/env node
// Weight budget check. Budgets come from docs/ARCHITECTURE.md §12.
// Usage: node scripts/check-size.mjs [--apk path/to/app.apk]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { gzipSync } from 'node:zlib';

const KB = 1024;
const MB = 1024 * 1024;

export const BUDGETS = {
  initialJs: 90 * KB,
  initialCss: 15 * KB,
  distTotal: 400 * KB, // raised from 350 on 2026-12-24 (DECISIONS D43)
  apk: 8 * MB,
};

// Chunks that are loaded on demand only. They do not count toward the initial or dist budget.
const LAZY_PATTERN = /(^|[\\/])(pdf|zip|pdf-lib|fflate|fontkit|demo)[-.\w]*\.js$/i; // demo: browser only, never loaded on the phone

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const gz = (file) => gzipSync(readFileSync(file), { level: 9 }).length;
const fmt = (n) => (n >= MB ? `${(n / MB).toFixed(2)} MB` : `${(n / KB).toFixed(1)} KB`);

function initialAssets(distDir) {
  const html = readFileSync(join(distDir, 'index.html'), 'utf8');
  const refs = [...html.matchAll(/(?:src|href)="\.?\/?([^"]+\.(?:js|css))"/g)].map((m) => m[1]);
  return refs.map((r) => join(distDir, r));
}

function main() {
  const args = process.argv.slice(2);
  const apkIdx = args.indexOf('--apk');
  const apkPath = apkIdx >= 0 ? args[apkIdx + 1] : null;
  const rows = [];
  let failed = false;

  const check = (label, size, budget) => {
    const ok = size <= budget;
    if (!ok) failed = true;
    rows.push({ item: label, size: fmt(size), budget: fmt(budget), result: ok ? 'ok' : 'OVER' });
  };

  if (apkPath) {
    if (!existsSync(apkPath)) {
      console.error(`APK not found: ${apkPath}`);
      process.exit(2);
    }
    check(`APK ${relative(process.cwd(), apkPath)}`, statSync(apkPath).size, BUDGETS.apk);
  } else {
    const dist = 'dist';
    if (!existsSync(join(dist, 'index.html'))) {
      console.error('dist/index.html not found. Run `npm run build` first.');
      process.exit(2);
    }
    const initial = initialAssets(dist);
    const jsSize = initial.filter((f) => extname(f) === '.js').reduce((s, f) => s + gz(f), 0);
    const cssSize = initial.filter((f) => extname(f) === '.css').reduce((s, f) => s + gz(f), 0);
    const total = walk(dist)
      .filter((f) => !LAZY_PATTERN.test(f))
      .reduce((s, f) => s + statSync(f).size, 0);
    check('Initial JS (gzip)', jsSize, BUDGETS.initialJs);
    check('Initial CSS (gzip)', cssSize, BUDGETS.initialCss);
    check('dist/ total, lazy chunks excluded', total, BUDGETS.distTotal);
  }

  const w = (k) => Math.max(...rows.map((r) => String(r[k]).length), k.length);
  const cols = ['item', 'size', 'budget', 'result'];
  const line = (r) => cols.map((c) => String(r[c]).padEnd(w(c))).join('  ');
  console.log(line(Object.fromEntries(cols.map((c) => [c, c]))));
  console.log(cols.map((c) => '-'.repeat(w(c))).join('  '));
  rows.forEach((r) => console.log(line(r)));

  if (failed) {
    console.error('\nWeight budget exceeded. Do not raise the budget silently: see docs/ARCHITECTURE.md §12.');
    process.exit(1);
  }
}

main();
