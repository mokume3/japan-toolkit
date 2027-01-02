import { expect, test } from 'vitest';
import { allBmpString, E } from '../../test/helpers/oracle';
import { codeToString } from './codeToString';

test('codeToString は全 BMP 文字列で一致', () => {
  const s = allBmpString();
  expect(codeToString(E.stringToCode(s))).toBe(E.codeToString(E.stringToCode(s)));
});

test('空入力', () => {
  expect(codeToString([])).toBe('');
});

test('codeToString は配列風のオブジェクトも受け付ける', () => {
  expect(codeToString({ length: 2, 0: 0x3042, 1: 0x3044 })).toBe('あい');
});

test('codeToString は配列・配列風でない入力で TypeError を投げる', () => {
  for (const invalid of [
    null,
    undefined,
    123,
    true,
    'abc',
    new String('ab'),
    {},
    new Set([0x3042]),
  ]) {
    expect(() => codeToString(invalid as never)).toThrow(
      /japan-toolkit: expected an array of numbers/,
    );
  }
});
