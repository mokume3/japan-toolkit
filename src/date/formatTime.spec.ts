import { expect, test } from 'vitest';
import { formatTime } from './formatTime';
import { parseTime } from './parseTime';

test('formatTime は時と分を 2 桁で書き、翌日の時刻に 24 を足す', () => {
  expect(formatTime({ dayOffset: 0, hour: 9, minute: 5 })).toBe('09:05');
  expect(formatTime({ dayOffset: 1, hour: 1, minute: 30 })).toBe('25:30');
  expect(formatTime({ dayOffset: 1, hour: 0, minute: 0 })).toBe('24:00');
});

test('formatTime は 00:00 から 47:59 のすべてで parseTime の結果を元に戻す', () => {
  for (let total = 0; total < 48 * 60; total++) {
    const two = (n: number): string => String(n).padStart(2, '0');
    const text = `${two(Math.floor(total / 60))}:${two(total % 60)}`;
    const time = parseTime(text);
    expect(time).not.toBeNull();
    if (time === null) continue;
    expect((time.dayOffset * 24 + time.hour) * 60 + time.minute).toBe(total);
    expect(formatTime(time)).toBe(text);
  }
});

test.each([
  [null],
  [undefined],
  ['25:30'],
  [{ hour: 1, minute: 30 }],
  [{ dayOffset: 1, hour: 1 }],
  [{ dayOffset: 1, hour: '1', minute: 30 }],
])('formatTime は型の違う %j のとき TypeError を投げる', (time) => {
  expect(() => formatTime(time as never)).toThrow(TypeError);
});

test.each([
  [{ dayOffset: 2, hour: 1, minute: 30 }],
  [{ dayOffset: -1, hour: 1, minute: 30 }],
  [{ dayOffset: 0, hour: 24, minute: 0 }],
  [{ dayOffset: 0, hour: -1, minute: 0 }],
  [{ dayOffset: 0, hour: 1, minute: 60 }],
  [{ dayOffset: 0, hour: 1, minute: 1.5 }],
  [{ dayOffset: 0, hour: Number.NaN, minute: 0 }],
])('formatTime は範囲の外の %j のとき RangeError を投げる', (time) => {
  expect(() => formatTime(time)).toThrow(RangeError);
});
