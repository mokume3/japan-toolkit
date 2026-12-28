import { expect, test } from 'vitest';
import { codeToPrefecture } from './codeToPrefecture';
import { prefectureToCode } from './prefectureToCode';
import { splitPrefecture } from './splitPrefecture';

test('codeToPrefecture は 47 件すべてで、ほかの関数と往復する', () => {
  const names = new Set<string>();
  for (let i = 1; i <= 47; i++) {
    const code = String(i).padStart(2, '0');
    const name = codeToPrefecture(code);
    expect(name).toMatch(/^.{2,3}[都道府県]$/);
    expect(prefectureToCode(name!)).toBe(code);
    expect(splitPrefecture(`${name}あ市`)).toEqual({ prefecture: name, rest: 'あ市' });
    names.add(name!);
  }
  expect(names.size).toBe(47);
});

test.each(['', '0', '1', '00', '48', '99', '013', '１３', ' 13', '1a', '1.', '-1', '1e'])(
  'codeToPrefecture は当たらない %j で null を返す',
  (s) => {
    expect(codeToPrefecture(s)).toBeNull();
  },
);

test.each([13, null, undefined])(
  'codeToPrefecture は文字列でない %j で TypeError を投げる',
  (v) => {
    expect(() => codeToPrefecture(v as never)).toThrow(TypeError);
  },
);
