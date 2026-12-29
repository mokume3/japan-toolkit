import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from 'vitest';
import { holidayName } from '../src/index';
import { fromDays, toDays } from './helpers/civil-age';

// 内閣府の資料の控え。取り直しは scripts/check-holidays.ts
const csv = readFileSync(resolve(import.meta.dirname, '../scripts/data/syukujitsu.csv'), 'utf8');
const official = new Map(
  csv
    .trimEnd()
    .split('\n')
    .slice(1)
    .map((line) => {
      const [date, name] = line.split(',');
      return [date, name] as const;
    }),
);
// 資料は後から付いた名前を並べているが、当時の名前だけを返す
official.set('2019/10/14', '体育の日');

test('holidayName は内閣府の資料のすべての日付で、祝日の有無と名前が一致する', () => {
  const lastYear = Number([...official.keys()][official.size - 1].slice(0, 4));
  expect(lastYear).toBeGreaterThanOrEqual(2027);
  const wrong: string[] = [];
  for (let d = toDays(1955, 1, 1); d <= toDays(lastYear, 12, 31); d++) {
    const date = fromDays(d);
    const key = `${date.year}/${date.month}/${date.day}`;
    const name = holidayName(date);
    if (name !== (official.get(key) ?? null)) wrong.push(`${key} ${name}`);
  }
  expect(wrong).toEqual([]);
});
