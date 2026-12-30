/**
 * 固定電話の番号の区切りの表を生成する（pnpm gen:phone）。
 *
 * 入力: scripts/data/phone-areas.txt（scripts/extract-phone-areas.py で総務省の資料から取り出す）
 * 出力: src/_internal/phone/generated/phone-areas.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/** 市外局番の数。総務省の「市外局番の一覧」（令和 8 年 3 月 1 日現在）と同じ。変わったら一覧と見比べて直す */
const AREA_COUNT = 387;

const text = readFileSync(
  fileURLToPath(new URL('./data/phone-areas.txt', import.meta.url)),
  'utf8',
);
/** 添字は先頭 6 桁から 0 を除いた 5 桁。値は 0 を除いた市外局番の桁数（表にない番号は 0） */
const lengths = new Uint8Array(100000);
const areas = new Set<string>();
for (const line of text.split('\n')) {
  if (line === '' || line.startsWith('#')) continue;
  const m = /^(0\d{5})-(0\d{5})\t(0\d{1,4})$/.exec(line);
  if (!m) throw new Error(`unexpected line: ${line}`);
  const [, first, last, area] = m;
  if (!first.startsWith(area) || !last.startsWith(area)) throw new Error(`wrong area: ${line}`);
  lengths.fill(area.length - 1, Number(first), Number(last) + 1);
  areas.add(area);
}
if (areas.size !== AREA_COUNT) {
  throw new Error(`area codes: expected ${AREA_COUNT}, got ${areas.size}`);
}

/** 範囲がすべて同じ値ならその値、違えば `-` に続けて 10 等分した子を並べる */
function render(start: number, width: number): string {
  const part = lengths.subarray(start, start + width);
  if (part.every((v) => v === part[0])) return String(part[0]);
  const child = width / 10;
  return `-${Array.from({ length: 10 }, (_, i) => render(start + i * child, child)).join('')}`;
}
const tree = render(0, lengths.length);

const dates = text
  .split('\n')
  .filter((l) => /^# 0\d: /.test(l))
  .map((l) => `//   ${l.slice(2)}`);
const outPath = fileURLToPath(
  new URL('../src/_internal/phone/generated/phone-areas.ts', import.meta.url),
);
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(
  outPath,
  `// 生成物・手で編集しない（scripts/gen-phone.ts を pnpm gen:phone で実行して再生成する）
//
// 出典: 総務省「電気通信番号指定状況」を加工して作成
${dates.join('\n')}

/**
 * 固定電話の番号（先頭の 0 を除く）を 1 桁ずつたどって、市外局番の桁数（0 を除く）を引く木。
 * \`-\` は枝分かれで、次の桁が 0〜9 のときの子が 10 個続く。数字は桁数で、0 は使われない番号
 */
export const PHONE_AREAS: string =
  '${tree}';
`,
);
console.log(`areas ${areas.size}, tree ${tree.length}`);
console.log(`wrote ${outPath}`);
