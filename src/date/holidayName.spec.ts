import { expect, test } from 'vitest';
import { holidayName } from './holidayName';

const at = (text: string) => {
  const [year, month, day] = text.split('-').map(Number);
  return { year, month, day };
};

test.each([
  ['1955-1-1', '元日'],
  ['2050-12-31', null],
  ['2026-5-5', 'こどもの日'],
  ['2026-5-7', null],
  // 日曜でも、祝日でなければ null
  ['2026-5-10', null],
  // 決まりの変わり目
  ['1966-2-11', null],
  ['1967-2-11', '建国記念の日'],
  ['1999-1-15', '成人の日'],
  ['2000-1-15', null],
  ['2000-1-10', '成人の日'],
  ['1988-4-29', '天皇誕生日'],
  ['1989-4-29', 'みどりの日'],
  ['2007-4-29', '昭和の日'],
  ['2006-5-4', '休日'],
  ['2007-5-4', 'みどりの日'],
  ['2018-12-23', '天皇誕生日'],
  ['2019-12-23', null],
  ['2019-2-23', null],
  ['2020-2-23', '天皇誕生日'],
  ['2019-10-14', '体育の日'],
  // 1 回だけの休み
  ['2019-4-30', '休日'],
  ['2019-5-1', '休日（祝日扱い）'],
  ['2019-5-2', '休日'],
  ['2019-10-22', '休日（祝日扱い）'],
  // 五輪の特例
  ['2020-7-23', '海の日'],
  ['2020-7-24', 'スポーツの日'],
  ['2020-8-10', '山の日'],
  ['2020-8-11', null],
  ['2020-10-12', null],
  ['2021-8-8', '山の日'],
  ['2021-8-9', '休日'],
  ['2021-10-11', null],
  ['2022-10-10', 'スポーツの日'],
])('holidayName は %s を %s とする', (date, expected) => {
  expect(holidayName(at(date))).toBe(expected);
});

test('holidayName は振替休日を施行の後だけ休日にする', () => {
  // 1973-02-11（日）は施行の前なので振り替えない。1973-04-29（日）から始まる
  expect(holidayName(at('1973-2-12'))).toBeNull();
  expect(holidayName(at('1973-4-30'))).toBe('休日');
});

test('holidayName は振替休日が祝日に当たるとき、2007 年から次の平日へ送る', () => {
  // 2009・2015・2026 年は 5 月 3 日が日曜で、4・5 日も祝日
  for (const year of [2009, 2015, 2026])
    expect(holidayName({ year, month: 5, day: 6 })).toBe('休日');
  expect(holidayName(at('2008-5-6'))).toBe('休日');
  // 2003 年は 5 月 4 日が日曜で祝日でないので、6 日は休みにならない
  expect(holidayName(at('2003-5-6'))).toBeNull();
});

test('holidayName は祝日にはさまれた日を国民の休日にする', () => {
  expect(holidayName(at('1985-5-4'))).toBeNull();
  expect(holidayName(at('1988-5-4'))).toBe('休日');
  // 日曜と、振替休日になる月曜は、もとの決まりのまま
  expect(holidayName(at('1986-5-4'))).toBeNull();
  for (const date of ['2009-9-22', '2015-9-22', '2026-9-22', '2032-9-21']) {
    expect(holidayName(at(date))).toBe('休日');
  }
});

test('holidayName の春分の日と秋分の日は国立天文台の 2020〜2050 年の予想と一致する', () => {
  // https://www.nao.ac.jp/faq/a0301.html
  const march21 = new Set([2022, 2023, 2027, 2031, 2035, 2039, 2043, 2047]);
  const september22 = new Set([2020, 2024, 2028, 2032, 2036, 2040, 2044, 2045, 2048, 2049]);
  for (let year = 2020; year <= 2050; year++) {
    const spring = march21.has(year) ? 21 : 20;
    const autumn = september22.has(year) ? 22 : 23;
    expect(holidayName({ year, month: 3, day: spring }), `${year} 年の春分`).toBe('春分の日');
    expect(holidayName({ year, month: 9, day: autumn }), `${year} 年の秋分`).toBe('秋分の日');
  }
});

test('holidayName は引数の型と範囲を調べる', () => {
  expect(() => holidayName(null as never)).toThrow(TypeError);
  expect(() => holidayName('2026-01-01' as never)).toThrow(TypeError);
  expect(() => holidayName({ year: 2026, month: 1 } as never)).toThrow(
    new TypeError('japan-toolkit: day must be a number but got undefined.'),
  );
  expect(() => holidayName(at('1954-12-31'))).toThrow(
    new RangeError('japan-toolkit: year must be an integer from 1955 to 2050 but got 1954.'),
  );
  expect(() => holidayName(at('2051-1-1'))).toThrow(RangeError);
  expect(() => holidayName(at('2026-2-29'))).toThrow(RangeError);
});
