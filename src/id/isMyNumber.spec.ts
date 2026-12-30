import { expect, test } from 'vitest';
import { isMyNumber } from './isMyNumber';

// 算式から作った番号。左は検査用数字を除いた和を 11 で割った余り
test.each([
  [0, '123456780010'],
  [1, '123456780070'],
  [2, '123456780029'],
  [5, '123456780096'],
  [10, '123456780061'],
  [8, '012345678903'], // 0 で始まる番号
])('isMyNumber は余りが %d になる %s を true にする', (_, s) => {
  expect(isMyNumber(s)).toBe(true);
});

test.each(['12345678001', '12345678007', '12345678002', '01234567890'])(
  'isMyNumber は %s に続く検査用数字が 1 つだけ合う',
  (base) => {
    const ok = Array.from({ length: 10 }, (_, d) => d).filter((d) => isMyNumber(`${base}${d}`));
    expect(ok).toHaveLength(1);
  },
);

test.each([
  '',
  '12345678001',
  '1234567800100',
  '１２３４５６７８００１０',
  '1234 5678 0010',
  '1234-5678-0010',
  ' 123456780010',
  '123456780010\n',
  '12345678001a',
])('isMyNumber は形の違う %j を false にする', (s) => {
  expect(isMyNumber(s)).toBe(false);
});

test.each([123456780010, null, undefined, ['123456780010']])(
  'isMyNumber は文字列でない %j で TypeError を投げる',
  (v) => {
    expect(() => isMyNumber(v as never)).toThrow(TypeError);
  },
);
