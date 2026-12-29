import { expect, test } from 'vitest';
import { fiscalQuarter } from './fiscalQuarter';

test('fiscalQuarter は 4 月から 3 か月ごとに 1〜4 を返す', () => {
  const got = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3].map((month) =>
    fiscalQuarter({ year: 2026, month }),
  );
  expect(got).toEqual([1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4]);
});

test('fiscalQuarter は始まりの月から 3 か月ごとに数える', () => {
  for (let startMonth = 1; startMonth <= 12; startMonth++) {
    for (let i = 0; i < 12; i++) {
      const month = ((startMonth - 1 + i) % 12) + 1;
      const got = fiscalQuarter({ year: 2026, month, day: 1 }, { startMonth });
      expect(got, `${startMonth} 月始まりの ${month} 月`).toBe(Math.floor(i / 3) + 1);
    }
  }
});

test('fiscalQuarter は引数の型と範囲を調べる', () => {
  expect(() => fiscalQuarter(null as never)).toThrow(TypeError);
  expect(() => fiscalQuarter({ year: 2026, month: '4' } as never)).toThrow(TypeError);
  expect(() => fiscalQuarter({ year: 2026, month: 13 })).toThrow(RangeError);
  expect(() => fiscalQuarter({ year: 2026, month: 4, day: 31 })).toThrow(RangeError);
  expect(() => fiscalQuarter({ year: 2026, month: 4 }, { startMonth: 0 })).toThrow(RangeError);
  expect(() => fiscalQuarter({ year: 2026, month: 4 }, { startMonth: '4' } as never)).toThrow(
    TypeError,
  );
});
