import { expect, test } from 'vitest';
// ブラウザでも走らせるので、node:fs ではなく Vite の ?raw で読む
import data from '../../scripts/data/phone-areas.txt?raw';
import { formatPhoneNumber } from './formatPhoneNumber';

test.each([
  ['09012345678', '090-1234-5678'],
  ['08012345678', '080-1234-5678'],
  ['07012345678', '070-1234-5678'],
  ['06012345678', '060-1234-5678'],
  ['05012345678', '050-1234-5678'],
  ['08001234567', '0800-123-4567'],
  ['0120123456', '0120-123-456'],
  ['0570123456', '0570-123-456'],
  ['0990123456', '0990-123-456'],
])('formatPhoneNumber は固定電話以外の %j を %j にする', (s, expected) => {
  expect(formatPhoneNumber(s)).toBe(expected);
});

// 先頭が重なる市外局番を並べた
test.each([
  ['0312345678', '03-1234-5678'],
  ['0612345678', '06-1234-5678'],
  ['0222001234', '022-200-1234'],
  ['0223221234', '0223-22-1234'],
  ['0429001234', '04-2900-1234'],
  ['0429101234', '042-910-1234'],
  ['0471201234', '04-7120-1234'],
  ['0422201234', '0422-20-1234'],
  ['0499221234', '04992-2-1234'],
  ['0980221234', '09802-2-1234'],
  ['0980301234', '0980-30-1234'],
  ['0992001234', '099-200-1234'],
  ['0996921234', '09969-2-1234'],
])('formatPhoneNumber は固定電話の %j を %j にする', (s, expected) => {
  expect(formatPhoneNumber(s)).toBe(expected);
});

// 10 万回呼ぶので、カバレッジを測る CI では既定の 5 秒を超える
test(
  'formatPhoneNumber は先頭 6 桁の 10 万通りすべてで、総務省の資料のとおりに区切る',
  { timeout: 60_000 },
  () => {
    const areas = new Map<string, string>();
    for (const line of data.split('\n')) {
      if (line === '' || line.startsWith('#')) continue;
      const [range, area] = line.split('\t');
      const [first, last] = range.split('-').map(Number);
      for (let n = first; n <= last; n++) areas.set(String(n).padStart(6, '0'), area);
    }
    expect(areas.size).toBe(41987);

    const wrong: string[] = [];
    for (let n = 0; n < 100000; n++) {
      const head = String(n).padStart(6, '0');
      // 10 桁で固定電話でないもの。区切り方は別のテストで確かめている
      if (/^0(?:120|570|990)/.test(head)) {
        if (areas.has(head)) wrong.push(head);
        continue;
      }
      // 03・06 で始まる市外局番はほかにないので、表にない局番でも区切る
      const area = areas.get(head) ?? /^0[36]/.exec(head)?.[0];
      const expected = area === undefined ? null : `${area}-${head.slice(area.length)}-1234`;
      if (formatPhoneNumber(`${head}1234`) !== expected) wrong.push(head);
    }
    expect(wrong).toEqual([]);
  },
);

test.each([
  '090-1234-5678',
  '０９０１２３４５６７８',
  '０９０－１２３４－５６７８',
  '090 1234 5678',
  '　090　1234　5678\n',
  '090ー1234ー5678',
  '090ｰ1234ｰ5678',
  '090−1234‐5678',
  '(090)1234-5678',
  '090（1234）5678',
  '0901-234-5678',
  '090--1234-5678',
  '+819012345678',
  '+81 90-1234-5678',
  '+81-90-1234-5678',
  '+81 (0)90-1234-5678',
  '+81 090-1234-5678',
  '＋８１　９０－１２３４－５６７８',
])('formatPhoneNumber は %j を 090-1234-5678 にする', (s) => {
  expect(formatPhoneNumber(s)).toBe('090-1234-5678');
});

test('formatPhoneNumber は固定電話でも +81 と間違った区切りを読む', () => {
  expect(formatPhoneNumber('+81 3-1234-5678')).toBe('03-1234-5678');
  expect(formatPhoneNumber('022-322-1234')).toBe('0223-22-1234');
});

test.each([
  '',
  ' ',
  '-',
  '+',
  '+81',
  '+81 0',
  '12345',
  '110',
  '0901234567',
  '090123456789',
  '031234567',
  '03123456789',
  '01201234567',
  '0800123456',
  '9012345678',
  '819012345678',
  '+1 212-555-1234',
  '+82 10-1234-5678',
  '81+9012345678',
  '++819012345678',
  '03-1234-5678 内線12',
  '03-1234-5678#12',
  'TEL:03-1234-5678',
  '03.1234.5678',
  '〇三一二三四五六七八',
  // 指定のない番号・機器用の番号
  '09002345678',
  '05002345678',
  '02012345678',
  '02041234567',
  '06001234567',
  '0170123456',
  '0180123456',
  // 総務省の資料にない局番
  '0451234567',
  '0000000000',
  '0100000000',
])('formatPhoneNumber は読めない %j で null を返す', (s) => {
  expect(formatPhoneNumber(s)).toBeNull();
});

test.each(['090-1234-5678', '0120-123-456', '0800-123-4567', '0223-22-1234', '04992-2-1234'])(
  'formatPhoneNumber は整えた %j をもう一度かけても変えない',
  (s) => {
    expect(formatPhoneNumber(s)).toBe(s);
  },
);

test('formatPhoneNumber は長い区切りや数字の並びでも遅くならない', () => {
  const started = performance.now();
  for (const c of [' ', '-', '(', '0', '+81']) {
    const long = c.repeat(50_000);
    for (const s of [long, `${long}x`, `090${long}x`, `+81${long}x`]) {
      expect(formatPhoneNumber(s)).toBeNull();
    }
  }
  expect(performance.now() - started).toBeLessThan(500);
});

test.each([9012345678, null, undefined])(
  'formatPhoneNumber は文字列でない %j で TypeError を投げる',
  (v) => {
    expect(() => formatPhoneNumber(v as never)).toThrow(TypeError);
  },
);
