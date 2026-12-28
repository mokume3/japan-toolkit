import { expect, test } from 'vitest';
import { splitPrefecture } from './splitPrefecture';

test.each([
  ['東京都千代田区永田町1-7-1', '東京都', '千代田区永田町1-7-1'],
  ['京都府京都市中京区', '京都府', '京都市中京区'],
  ['大阪府大阪市', '大阪府', '大阪市'],
  ['北海道札幌市', '北海道', '札幌市'],
  ['神奈川県横浜市', '神奈川県', '横浜市'],
  ['和歌山県', '和歌山県', ''],
  ['　東京都 千代田区 ', '東京都', '千代田区'],
])('splitPrefecture は %j を分ける', (s, prefecture, rest) => {
  expect(splitPrefecture(s)).toEqual({ prefecture, rest });
});

test.each(['', '東京', '千代田区永田町', '京都市中京区', '住所：東京都', '〒100-0014 東京都'])(
  'splitPrefecture は都道府県で始まらない %j で null を返す',
  (s) => {
    expect(splitPrefecture(s)).toBeNull();
  },
);

test.each([1, null, undefined])('splitPrefecture は文字列でない %j で TypeError を投げる', (v) => {
  expect(() => splitPrefecture(v as never)).toThrow(TypeError);
});
