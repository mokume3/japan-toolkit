import { expect, test } from 'vitest';
import { prefectureToCode } from './prefectureToCode';

// JIS X 0401 の代表の値（地方の境目を選んだ）
test.each([
  ['北海道', '01'],
  ['青森県', '02'],
  ['福島県', '07'],
  ['茨城県', '08'],
  ['東京都', '13'],
  ['新潟県', '15'],
  ['愛知県', '23'],
  ['三重県', '24'],
  ['京都府', '26'],
  ['大阪府', '27'],
  ['鳥取県', '31'],
  ['徳島県', '36'],
  ['福岡県', '40'],
  ['沖縄県', '47'],
])('prefectureToCode は %s を %s にする', (name, code) => {
  expect(prefectureToCode(name)).toBe(code);
});

test.each(['', '東京', '東京都 ', '東京都千代田区', '江戸'])(
  'prefectureToCode は当たらない %j で null を返す',
  (s) => {
    expect(prefectureToCode(s)).toBeNull();
  },
);

test.each([13, null, undefined])(
  'prefectureToCode は文字列でない %j で TypeError を投げる',
  (v) => {
    expect(() => prefectureToCode(v as never)).toThrow(TypeError);
  },
);
