import type { CalendarDate } from '../types';
import {
  assertCalendarMonth,
  assertNumber,
  assertObject,
  fromDays,
  monthDay,
  toDays,
} from './calendar';

/** 扱う年。内閣府の資料が 1955 年から、国立天文台の春分・秋分の予想が 2050 年まであり、照合できる */
export const MIN_YEAR = 1955;
export const MAX_YEAR = 2050;

/** 祝日を調べられる日付か検査し、通算の日数にする */
export function readHolidayDate(date: CalendarDate, name: string, prefix = ''): number {
  assertObject(date, name);
  assertNumber(date.day, `${prefix}day`);
  assertCalendarMonth(date, prefix, MIN_YEAR, MAX_YEAR);
  return toDays(date.year, date.month, date.day);
}

/** 曜日（0 が日曜）。1970-01-01 は木曜。1970 年より前の負の数でも 0〜6 にする */
export function weekdayOf(days: number): number {
  return (((days + 4) % 7) + 7) % 7;
}

/** 春分・秋分の日の近似式。`base` は 1980 年の値。官報で決まるより先の年は推定値になる */
function equinoxDay(year: number, base: number): number {
  const n = year - 1980;
  return Math.floor(base + 0.242194 * n - Math.floor(n / 4));
}

/** 毎年の決まりによらない休み。鍵は年月日を並べた数 */
function specialName(key: number): string | null {
  switch (key) {
    case 19590410:
    case 19930609:
      return '結婚の儀';
    case 19890224:
      return '大喪の礼';
    case 19901112:
      return '即位礼正殿の儀';
    case 20190501:
    case 20191022:
      return '休日（祝日扱い）';
    // 五輪の特例。もとの日を祝日から外すのは ruleName で行う
    case 20200723:
    case 20210722:
      return '海の日';
    case 20200724:
    case 20210723:
      return 'スポーツの日';
    case 20200810:
    case 20210808:
      return '山の日';
    default:
      return null;
  }
}

/** 祝日法 2 条の祝日の名前。振替休日と国民の休日は含まない */
function ruleName(days: number): string | null {
  const date = fromDays(days);
  const { year, month, day } = date;
  const special = specialName(year * 10000 + monthDay(date));
  if (special !== null) return special;

  // その月の何回目の月曜か。月曜でなければ 0
  const monday = weekdayOf(days) === 1 ? Math.ceil(day / 7) : 0;
  const olympic = year === 2020 || year === 2021;
  switch (month) {
    case 1:
      if (day === 1) return '元日';
      return (year < 2000 ? day === 15 : monday === 2) ? '成人の日' : null;
    case 2:
      if (day === 11 && year >= 1967) return '建国記念の日';
      return day === 23 && year >= 2020 ? '天皇誕生日' : null;
    case 3:
      return day === equinoxDay(year, 20.8431) ? '春分の日' : null;
    case 4:
      if (day !== 29) return null;
      if (year < 1989) return '天皇誕生日';
      return year < 2007 ? 'みどりの日' : '昭和の日';
    case 5:
      if (day === 3) return '憲法記念日';
      if (day === 4 && year >= 2007) return 'みどりの日';
      return day === 5 ? 'こどもの日' : null;
    case 7:
      if (year < 1996 || olympic) return null;
      return (year < 2003 ? day === 20 : monday === 3) ? '海の日' : null;
    case 8:
      return day === 11 && year >= 2016 && !olympic ? '山の日' : null;
    case 9:
      if (day === equinoxDay(year, 23.2488)) return '秋分の日';
      return year >= 1966 && (year < 2003 ? day === 15 : monday === 3) ? '敬老の日' : null;
    case 10:
      if (year < 1966 || olympic || !(year < 2000 ? day === 10 : monday === 2)) return null;
      return year < 2020 ? '体育の日' : 'スポーツの日';
    case 11:
      if (day === 3) return '文化の日';
      return day === 23 ? '勤労感謝の日' : null;
    case 12:
      return day === 23 && year >= 1989 && year <= 2018 ? '天皇誕生日' : null;
    default:
      return null;
  }
}

/** 振替休日か（祝日法 3 条 2 項）。祝日でない日を渡す */
function isSubstitute(days: number): boolean {
  if (days < toDays(1973, 4, 12)) return false;
  // 2006 年までは、日曜の祝日の翌日だけ。2007 年からは、日曜から祝日が続いた後の最初の日
  if (days < toDays(2007, 1, 1)) return weekdayOf(days) === 1 && ruleName(days - 1) !== null;
  for (let d = days - 1; ruleName(d) !== null; d--) {
    if (weekdayOf(d) === 0) return true;
  }
  return false;
}

/** 国民の休日か（祝日法 3 条 3 項）。祝日でない日を渡す */
function isBetweenHolidays(days: number): boolean {
  return (
    days >= toDays(1985, 12, 27) &&
    weekdayOf(days) !== 0 &&
    ruleName(days - 1) !== null &&
    ruleName(days + 1) !== null
  );
}

/** 祝日・休日の名前。どちらでもなければ `null` */
export function holidayNameAt(days: number): string | null {
  return ruleName(days) ?? (isSubstitute(days) || isBetweenHolidays(days) ? '休日' : null);
}
