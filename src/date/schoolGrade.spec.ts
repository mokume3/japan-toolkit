import { expect, test } from 'vitest';
import { birthDays, fromDays, reachDay } from '../../test/helpers/civil-age';
import { schoolGrade } from './schoolGrade';

const ymd = (year: number, month: number, day: number) => ({ year, month, day });
const GRADES = ['小1', '小2', '小3', '小4', '小5', '小6', '中1', '中2', '中3', '高1', '高2', '高3'];

test.each([
  [ymd(2019, 4, 1), ymd(2026, 4, 1), '小2'],
  [ymd(2019, 4, 2), ymd(2026, 4, 1), '小1'],
  [ymd(2019, 4, 2), ymd(2026, 3, 31), null],
  [ymd(2020, 1, 1), ymd(2026, 4, 1), '小1'],
  [ymd(2008, 4, 2), ymd(2027, 3, 31), '高3'],
  [ymd(2008, 4, 2), ymd(2027, 4, 1), null],
  [ymd(2019, 4, 2), ymd(2019, 4, 2), null],
])('schoolGrade は %j の %j の学年を %s にする', (birth, on, expected) => {
  expect(schoolGrade(birth, on)).toBe(expected);
});

test('schoolGrade は学校教育法 17 条のとおりに数えた入学の年と一致する', () => {
  const wrong: string[] = [];
  for (const birth of birthDays()) {
    // 満 6 歳に達した日の翌日以後の、最初の 4 月 1 日に入学する
    const next = fromDays(reachDay(birth, 6) + 1);
    const entry =
      next.month < 4 || (next.month === 4 && next.day === 1) ? next.year : next.year + 1;
    const got = [schoolGrade(birth, ymd(entry, 3, 31))];
    for (let i = 0; i < 12; i++) {
      got.push(schoolGrade(birth, ymd(entry + i, 4, 1)));
      if (schoolGrade(birth, ymd(entry + i + 1, 3, 31)) !== GRADES[i]) {
        wrong.push(JSON.stringify([birth, i]));
      }
    }
    got.push(schoolGrade(birth, ymd(entry + 12, 4, 1)));
    if (got.join() !== [null, ...GRADES, null].join()) wrong.push(JSON.stringify([birth, got]));
  }
  expect(wrong).toEqual([]);
});

test('schoolGrade は引数の型と範囲を調べる', () => {
  const ok = ymd(2019, 4, 1);
  expect(() => schoolGrade(null as never, ok)).toThrow(TypeError);
  expect(() => schoolGrade(ok, { fiscalYear: 2026 } as never)).toThrow(TypeError);
  expect(() => schoolGrade(ymd(2019, 2, 29), ymd(2026, 4, 1))).toThrow(RangeError);
  expect(() => schoolGrade(ymd(2019, 4, 2), ok)).toThrow(
    new RangeError('japan-toolkit: on must not be before birth.'),
  );
});
