#!/usr/bin/env node
// Fails when a Svelte component contains user-visible literal text. All strings live in src/lib/i18n/it.ts.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const f = join(dir, n);
    return statSync(f).isDirectory() ? walk(f) : f.endsWith('.svelte') ? [f] : [];
  });

const problems = [];
for (const file of walk('src')) {
  let s = readFileSync(file, 'utf8');
  s = s.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  // Drop template expressions, innermost first.
  for (let i = 0; i < 6; i++) s = s.replace(/\{[^{}]*\}/g, '');
  for (const m of s.matchAll(/>([^<>]+)</g)) {
    const text = m[1].trim();
    if (/[A-Za-zÀ-ÿ]{2,}/.test(text)) problems.push(`${file}: text "${text}"`);
  }
  for (const m of s.matchAll(/\b(aria-label|placeholder|title|alt)="([^"]*)"/g)) {
    if (/[A-Za-zÀ-ÿ]{2,}/.test(m[2])) problems.push(`${file}: ${m[1]}="${m[2]}"`);
  }
}
if (problems.length) {
  console.error('Literal strings found in components. Move them to src/lib/i18n/it.ts:\n' + problems.map((p) => '  ' + p).join('\n'));
  process.exit(1);
}
console.log('check-strings: ok');
