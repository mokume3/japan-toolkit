import { expect, test } from 'vitest';
import { formatPostalCode } from './formatPostalCode';

test.each([
  '123-4567',
  '1234567',
  '〒123-4567',
  '〒１２３４５６７',
  '１２３－４５６７',
  '〒 123-4567',
  ' 123-4567\n',
  '　〒123　4567　',
  '123 - 4567',
  '123ー4567',
  '１２３ｰ４５６７',
  '123−4567',
  '123‐4567',
  '123–4567',
  '123―4567',
])('formatPostalCode は %j を 123-4567 にする', (s) => {
  expect(formatPostalCode(s)).toBe('123-4567');
});

test('formatPostalCode は先頭の 0 を残す', () => {
  expect(formatPostalCode('〒0600001')).toBe('060-0001');
});

test.each([
  '',
  '〒',
  '12345',
  '123-456',
  '123-45678',
  '12-34567',
  '1234-567',
  '123--4567',
  '〒〒123-4567',
  '123〜4567',
  '一二三-四五六七',
  '〒123-4567 東京都',
  '123-4567-',
])('formatPostalCode は読めない %j で null を返す', (s) => {
  expect(formatPostalCode(s)).toBeNull();
});

test.each([1234567, null, undefined])(
  'formatPostalCode は文字列でない %j で TypeError を投げる',
  (v) => {
    expect(() => formatPostalCode(v as never)).toThrow(TypeError);
  },
);
