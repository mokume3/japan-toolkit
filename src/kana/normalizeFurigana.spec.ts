import { expect, test } from 'vitest';
import { isKatakana } from '../charset/isKatakana';
import { normalizeFurigana } from './normalizeFurigana';

test.each([
  // かなの種類
  ['ﾔﾏﾀﾞ ﾀﾛｳ', 'ヤマダ　タロウ'],
  ['やまだ たろう', 'ヤマダ　タロウ'],
  ['ﾔﾏﾀﾞ　たろう', 'ヤマダ　タロウ'],
  ['いすゞ', 'イスヾ'],
  ['さゝき', 'サヽキ'],
  ['ﾊﾝ･ｿﾛ', 'ハン・ソロ'],
  ['らーめん', 'ラーメン'],
  // 単独の濁点・半濁点と結合文字
  ['ヤマタ゛', 'ヤマダ'],
  ['やまた゛', 'ヤマダ'],
  ['か\u3099', 'ガ'],
  ['ハ゜ハ\u309a', 'パパ'],
  ['う゛', 'ヴ'],
  ['わ゛ヰ゛ヱ゛を゛', 'ヷヸヹヺ'],
  ['ヤマタﾞ', 'ヤマダ'],
  ['ﾔﾏﾀ゛', 'ヤマダ'],
  ['ゝ゛', 'ヾ'],
  // 空白
  ['  ヤマダ \t　タロウ\n', 'ヤマダ　タロウ'],
  ['ヤマダ\u00a0タロウ', 'ヤマダ　タロウ'],
  ['　', ''],
  ['', ''],
])('normalizeFurigana は %j を %j にする', (s, want) => {
  expect(normalizeFurigana(s)).toBe(want);
});

test.each([
  ['ア゛', 'ア゛'], // 合成した文字がない
  ['ガ゛', 'ガ゛'],
  ['゛ア', '゛ア'],
  ['カ゜', 'カ゜'],
  ['カ ゛', 'カ　゛'],
  ['山田　太郎', '山田　太郎'],
  ['Ａbc１㈱\ufa19𠮷', 'Ａbc１㈱\ufa19𠮷'],
  ['e\u0301', 'e\u0301'],
])('normalizeFurigana は対象でない文字を変えない（%j）', (s, want) => {
  expect(normalizeFurigana(s)).toBe(want);
});

test('normalizeFurigana は 2 回かけても結果が変わらない', () => {
  for (const s of ['ﾔﾏﾀﾞ  たろう', 'ア゛゛', 'カ゛゛', 'ｶﾞﾞ', 'いすゞ゛']) {
    const once = normalizeFurigana(s);
    expect(normalizeFurigana(once)).toBe(once);
  }
});

test('normalizeFurigana の後に isKatakana で調べられる', () => {
  expect(isKatakana(normalizeFurigana('ﾔﾏﾀﾞ たろう'), { allow: '　' })).toBe(true);
  expect(isKatakana(normalizeFurigana('山田 たろう'), { allow: '　' })).toBe(false);
});

test.each([1, null, undefined])(
  'normalizeFurigana は文字列でない %j で TypeError を投げる',
  (v) => {
    expect(() => normalizeFurigana(v as never)).toThrow(TypeError);
  },
);
