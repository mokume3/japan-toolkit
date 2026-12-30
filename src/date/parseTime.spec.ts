import { expect, test } from 'vitest';
import { parseTime } from './parseTime';

test.each([
  ['25:30', 1, 1, 30],
  ['24:00', 1, 0, 0],
  ['23:59', 0, 23, 59],
  ['47:59', 1, 23, 59],
  ['0:00', 0, 0, 0],
  ['00:00', 0, 0, 0],
  ['9:05', 0, 9, 5],
  ['09:05', 0, 9, 5],
  ['２５：３０', 1, 1, 30],
  ['25時30分', 1, 1, 30],
  ['９時５分', 0, 9, 5],
  ['9時05分', 0, 9, 5],
  ['25時', 1, 1, 0],
  [' 25 : 30 ', 1, 1, 30],
  ['　25　時　30　分　', 1, 1, 30],
])('parseTime は %s を読む', (str, dayOffset, hour, minute) => {
  expect(parseTime(str)).toStrictEqual({ dayOffset, hour, minute });
});

test.each([
  '',
  ' ',
  '25',
  '48:00',
  '99:00',
  '100:00',
  '25:60',
  '25:5',
  '25:300',
  '25:',
  ':30',
  '25:30:00',
  '-1:00',
  '2 5:30',
  '25:3 0',
  '25時30',
  '25時60分',
  '25:30分',
  '25時半',
  '30分',
  '午後1時',
  '1:30 PM',
  '二時',
  '25:30\n26:00',
  '25\t:30',
  '\n25:30',
])('parseTime は %j のとき null を返す', (str) => {
  expect(parseTime(str)).toBeNull();
});

test('parseTime は長い空白でも遅くならない', () => {
  const spaces = ' '.repeat(50_000);
  const start = performance.now();
  expect(parseTime(`${spaces}25${spaces}:${spaces}30${spaces}x`)).toBeNull();
  expect(parseTime(`25${spaces}`)).toBeNull();
  expect(parseTime(`25時${spaces}x`)).toBeNull();
  expect(parseTime(`25時${spaces}30${spaces}`)).toBeNull();
  expect(parseTime(`25:30${spaces}`)).not.toBeNull();
  expect(performance.now() - start).toBeLessThan(500);
});

test('parseTime は文字列でないとき TypeError を投げる', () => {
  for (const value of [null, undefined, 25, {}]) {
    expect(() => parseTime(value as never)).toThrow(TypeError);
  }
});
