/**
 * 内閣府の祝日の資料を取り直し、リポジトリの控え（scripts/data/syukujitsu.csv）と比べる。
 *
 *   pnpm exec tsx scripts/check-holidays.ts          違えば差分を出して 1 で終わる
 *   pnpm exec tsx scripts/check-holidays.ts --write  控えを取り直した内容で書き換える
 *
 * 控えは UTF-8・LF に直したもの。祝日の関数との照合は test/holiday-data.test.ts で行う
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SOURCE = 'https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu.csv';
const copy = fileURLToPath(new URL('./data/syukujitsu.csv', import.meta.url));

const response = await fetch(SOURCE, { signal: AbortSignal.timeout(30_000) });
if (!response.ok) throw new Error(`${SOURCE}: HTTP ${response.status}`);
const lines = new TextDecoder('shift_jis', { fatal: true })
  .decode(await response.arrayBuffer())
  .trim()
  .split(/\r?\n/);

// 障害の案内などの別のページや、列の変わった資料を控えにしないように、形を確かめる
const bad = lines.slice(1).find((line) => !/^\d{4}\/\d{1,2}\/\d{1,2},[^,]+$/.test(line));
if (bad !== undefined) throw new Error(`資料の形が変わっている: ${bad}`);
if (lines.length < 1000) throw new Error(`資料の行が少なすぎる: ${lines.length} 行`);

const next = `${lines.join('\n')}\n`;
if (process.argv.includes('--write')) {
  writeFileSync(copy, next);
  console.log(`${lines.length - 1} 日を書き込んだ`);
} else {
  const before = existsSync(copy) ? readFileSync(copy, 'utf8').trimEnd().split('\n') : [];
  const removed = before.filter((line) => !lines.includes(line));
  const added = lines.filter((line) => !before.includes(line));
  if (removed.length === 0 && added.length === 0) {
    console.log(`控えと同じ（${lines.length - 1} 日。最後は ${lines[lines.length - 1]}）`);
  } else {
    for (const line of removed) console.log(`- ${line}`);
    for (const line of added) console.log(`+ ${line}`);
    console.error('内閣府の資料が控えと違う。直し方は .github/CONTRIBUTING.md にある');
    process.exitCode = 1;
  }
}
