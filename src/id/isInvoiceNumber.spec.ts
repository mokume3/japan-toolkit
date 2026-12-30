import { expect, test } from 'vitest';
import { isInvoiceNumber } from './isInvoiceNumber';

test.each([
  'T7000012050002',
  'T1234567890123', // 法人番号の算式には合わない番号。個人事業者の番号に検査用数字があるとは、国税庁の説明に書かれていない
])('isInvoiceNumber は %s を true にする', (s) => {
  expect(isInvoiceNumber(s)).toBe(true);
});

test.each([
  '',
  '7000012050002',
  't7000012050002',
  'Ｔ7000012050002',
  'T-7000012050002',
  'T700001205000',
  'T70000120500020',
  'T７００００１２０５０００２',
  'T7000012050002\n',
])('isInvoiceNumber は形の違う %j を false にする', (s) => {
  expect(isInvoiceNumber(s)).toBe(false);
});

test.each([7000012050002, null, undefined])(
  'isInvoiceNumber は文字列でない %j で TypeError を投げる',
  (v) => {
    expect(() => isInvoiceNumber(v as never)).toThrow(TypeError);
  },
);
