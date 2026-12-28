import { expect, test } from 'vitest';
import { isCorporateNumber } from './isCorporateNumber';

test.each([
  '8700110005901', // 国税庁の計算例
  '7000012050002', // 国税庁の法人番号
])('isCorporateNumber は %s を true にする', (s) => {
  expect(isCorporateNumber(s)).toBe(true);
});

test.each(['700110005901', '000012050002', '000000000000'])(
  'isCorporateNumber は %s の前に付く検査用数字が 1 つだけ合い、0 は合わない',
  (base) => {
    const ok = Array.from({ length: 10 }, (_, d) => d).filter((d) =>
      isCorporateNumber(`${d}${base}`),
    );
    expect(ok).toHaveLength(1);
    expect(ok).not.toContain(0);
  },
);

test('isCorporateNumber は基礎番号の 0 と 9 の打ち間違いを見つけられない', () => {
  // 9 で割った余りを使う算式の性質。変えると正しい番号をはじくので、そのままにする
  expect(isCorporateNumber('7900012050002')).toBe(true);
});

test.each([
  '',
  '700012050002',
  '70000120500020',
  '７００００１２０５０００２',
  '7-0000-1205-0002',
  '7000012050002\n',
  'T7000012050002',
])('isCorporateNumber は形の違う %j を false にする', (s) => {
  expect(isCorporateNumber(s)).toBe(false);
});

test.each([7000012050002, null, undefined])(
  'isCorporateNumber は文字列でない %j で TypeError を投げる',
  (v) => {
    expect(() => isCorporateNumber(v as never)).toThrow(TypeError);
  },
);
