import { expect, test } from 'vitest';
import { normalizeHyphen } from './normalizeHyphen';

test.each([
  '02d7',
  '2010',
  '2011',
  '2012',
  '2013',
  '2014',
  '2015',
  '2043',
  '2212',
  '2500',
  '2501',
  'fe58',
  'fe63',
  'ff0d',
])('normalizeHyphen は U+%s をいつも - にする', (hex) => {
  const h = String.fromCharCode(Number.parseInt(hex, 16));
  expect(normalizeHyphen(`03${h}1234${h}5678`)).toBe('03-1234-5678');
  expect(normalizeHyphen(`A${h}B`)).toBe('A-B');
});

test.each([
  ['1ー2ー3', '1-2-3'],
  ['１ー２ｰ３', '１-２-３'],
  ['芝公園4ー2ー8 タワーマンション', '芝公園4-2-8 タワーマンション'],
  ['ラーメン', 'ラーメン'],
  ['ﾗｰﾒﾝ', 'ﾗｰﾒﾝ'],
  ['3ーA', '3ーA'],
  ['Aー3', 'Aー3'],
  ['3ー', '3ー'],
  ['ー3', 'ー3'],
  ['1ーー2', '1ーー2'],
  ['一ー二', '一ー二'],
  ['10〜20', '10〜20'],
  ['10～20', '10～20'],
  ['a-b', 'a-b'],
  ['', ''],
])('normalizeHyphen は %j を %j にする', (s, want) => {
  expect(normalizeHyphen(s)).toBe(want);
  expect(normalizeHyphen(want)).toBe(want);
});

test.each([1, null, undefined])('normalizeHyphen は文字列でない %j で TypeError を投げる', (v) => {
  expect(() => normalizeHyphen(v as never)).toThrow(TypeError);
});
