import { describe, expect, test } from 'vitest';
import type { EncodeOptions } from '../types';
import { encodeEucjp } from './encodeEucjp';
import { encodeJis } from './encodeJis';
import { encodeSjis } from './encodeSjis';
import { findUnencodable } from './findUnencodable';

const encoders: ['SJIS' | 'EUCJP' | 'JIS', (s: string, o?: EncodeOptions) => Uint8Array][] = [
  ['SJIS', encodeSjis],
  ['EUCJP', encodeEucjp],
  ['JIS', encodeJis],
];

function throws(fn: () => unknown): boolean {
  try {
    fn();
    return false;
  } catch {
    return true;
  }
}

describe.each(encoders)('%s', (encoding, encode) => {
  test('findUnencodable は BMP の全単位で、エンコードできない文字と一致する', () => {
    const mismatched: string[] = [];
    for (let c = 0; c < 0x10000; c++) {
      const s = String.fromCharCode(c);
      const found = findUnencodable(s, encoding).length === 1;
      if (found !== throws(() => encode(s, { fallback: 'error' }))) mismatched.push(c.toString(16));
    }
    expect(mismatched).toEqual([]);
  });

  test('findUnencodable は位置を UTF-16 の単位で返す', () => {
    expect(findUnencodable('a🍣b𠮷あ🍣', encoding)).toEqual([
      { char: '🍣', index: 1 },
      { char: '𠮷', index: 4 },
      { char: '🍣', index: 7 },
    ]);
  });

  test('findUnencodable は孤立サロゲートを 1 単位で返す', () => {
    expect(findUnencodable('\ud83cあ\udf63\ud83c', encoding)).toEqual([
      { char: '\ud83c', index: 0 },
      { char: '\udf63', index: 2 },
      { char: '\ud83c', index: 3 },
    ]);
  });

  test('findUnencodable はすべて使えれば空の配列を返す', () => {
    expect(findUnencodable('', encoding)).toEqual([]);
    expect(findUnencodable('山田 ﾀﾛｳ abc\n', encoding)).toEqual([]);
  });
});

test('findUnencodable は Shift_JIS の機種依存文字を使える文字とみなす', () => {
  // encodeSjis は Windows-31J 相当なので、① や 髙 も書ける
  expect(findUnencodable('①髙﨑㈱', 'SJIS')).toEqual([]);
  expect(findUnencodable('한', 'SJIS')).toEqual([{ char: '한', index: 0 }]);
});

test.each([1, null, undefined])('findUnencodable は文字列でない %j で TypeError を投げる', (v) => {
  expect(() => findUnencodable(v as never, 'SJIS')).toThrow(TypeError);
});

test.each(['sjis', 'UTF8', '', null, undefined])(
  'findUnencodable は対応していない文字コード %j で TypeError を投げる',
  (v) => {
    expect(() => findUnencodable('', v as never)).toThrow(TypeError);
  },
);
