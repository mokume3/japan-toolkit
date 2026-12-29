# 年度・満年齢・学年・和暦の短い書式・24 時を超える時刻 設計書

- 日付: 2026-12-30
- 対象: japan-toolkit（`feat/form-input` の続き）
- 状態: 満年齢の数え方（案 A）はユーザーが選んだ。この設計書は承認待ち
- 計画: [機能の計画](../plans/wa-kit-plan.md) の第 2 弾の 1〜5

## 1. 目的

日本向けの Web アプリで、年度・年齢・学年の計算と、和暦・時刻の表記を、境目の日を間違えずに扱えるようにする。データの更新が要らないものだけを集める（和暦の表だけは改元のときに直す）。

### やらないこと

- 祝日・営業日・締め日と支払日（第 2 弾の 6〜8）。別の設計書にする。
- `Date` の受け取りと、省略時に「今日」を使うこと。時差で日付がずれるため。
- 留年・飛び級・就学の猶予、未就学（年少など）と大学の学年。
- 年度を終わりの年で呼ぶ数え方。
- 和暦のゼロ埋め（`R06.04.01`）と、`.` 以外の区切りでの出力。
- 秒、`午後 1 時`・`1 時半` の読み取り。

## 2. 公開する関数

どれも分類 `date`（`japan-toolkit/date`）に置く。

| 関数 | 戻り値 |
| --- | --- |
| `fiscalYear(date: CalendarMonth, options?: FiscalYearOptions)` | `number` |
| `fiscalQuarter(date: CalendarMonth, options?: FiscalYearOptions)` | `1 \| 2 \| 3 \| 4` |
| `ageAt(birth: CalendarDate, on: CalendarDate, options?: AgeAtOptions)` | `number` |
| `schoolGrade(birth: CalendarDate, on: CalendarDate)` | `SchoolGrade \| null` |
| `toWareki(date: WarekiDate, options?: ToWarekiOptions)` | `string`（今ある関数に `format` を足す） |
| `parseTime(str: string)` | `ClockTime \| null` |
| `formatTime(time: ClockTime)` | `string` |

型は `src/types.ts` に置き、公開する。

```ts
interface CalendarDate { year: number; month: number; day: number }
interface CalendarMonth { year: number; month: number; day?: number | undefined }
interface FiscalYearOptions { startMonth?: number | undefined } // 既定は 4
interface AgeAtOptions { reckoning?: 'birthday' | 'legal' | undefined } // 既定は 'birthday'
type SchoolGrade = '小1' | … | '小6' | '中1' | '中2' | '中3' | '高1' | '高2' | '高3';
interface ClockTime { dayOffset: number; hour: number; minute: number }
// ToWarekiOptions に足す
format?: 'name' | 'letter' | 'symbol' | undefined; // 既定は 'name'
```

## 3. 進め方の候補

| 満年齢の数え方 | 引き換え | 判断 |
| --- | --- | --- |
| A. 既定は誕生日に歳を取る。オプションで「達した日」の数え方も選べる | オプションが 1 つ増える | **採用**（ユーザーが選んだ） |
| B. 誕生日に歳を取る数え方だけ | 「達した日」が要る人は、自分で 1 日ずらす | 不採用 |
| C. 既定を「達した日」にする | 画面に出す年齢が誕生日の前日に増え、不具合に見える | 不採用 |

## 4. 日付の決まり（共通）

- `year` は 1〜9999、`month` は 1〜12、`day` はその月にある日。どれも整数。グレゴリオ暦で数える。
- 型が違えば `TypeError`、範囲の外とない日付（2 月 30 日）は `RangeError`。メッセージは `toWareki` と同じ形にする。
- `CalendarMonth` の `day` は計算に使わない。省けるようにするのは、年月だけのデータがあるため。書いてあれば検査する。
- `toWareki` の範囲（1868 年から、月日は 1873 年から）は変えない。

## 5. 関数ごとの決まり

### 年度と四半期

- 年度は、始まりの月を含む年で呼ぶ。`startMonth` 以降の月ならその年、前の月なら前の年。西暦 1 年の始まりの月より前は 0 を返す（特別扱いしない）。
- 四半期は、始まりの月から 3 か月ごとに 1〜4。
- `startMonth` は 1〜12 の整数。数値でなければ `TypeError`、範囲の外は `RangeError`。1 なら暦年と同じ。

```ts
fiscalYear({ year: 2026, month: 3, day: 31 }); // 2025
fiscalYear({ year: 2026, month: 4 }); // 2026
fiscalYear({ year: 2026, month: 9 }, { startMonth: 10 }); // 2025
fiscalQuarter({ year: 2026, month: 3 }); // 4
```

### 満年齢

根拠は「年齢計算ニ関スル法律」と民法 143 条。生まれた日を 1 日目と数え、誕生日の前日が終わる時に歳を取る。

- `'birthday'`: 誕生日になったら 1 つ増える。画面に出す年齢や年齢制限に使う。
- `'legal'`: 誕生日の前日に 1 つ増える。条文の「〜歳に達した日」を求めるときに使う。結果は、翌日の `'birthday'` の年齢と同じ。
- 2 月 29 日生まれは、平年では `'birthday'` で 3 月 1 日、`'legal'` で 2 月 28 日に増える。うるう年は 2 月 29 日と 2 月 28 日。
- `on` が `birth` より前なら `RangeError`。引数の順の取り違えに気づけるようにする。生まれた日は、どちらの数え方でも 0 歳。
- `reckoning` がほかの値なら `TypeError`。

```ts
ageAt({ year: 2000, month: 4, day: 1 }, { year: 2020, month: 3, day: 31 }); // 19
ageAt({ year: 2000, month: 4, day: 1 }, { year: 2020, month: 3, day: 31 }, { reckoning: 'legal' }); // 20
ageAt({ year: 2004, month: 2, day: 29 }, { year: 2023, month: 2, day: 28 }); // 18
ageAt({ year: 2004, month: 2, day: 29 }, { year: 2023, month: 3, day: 1 }); // 19
```

### 学年

根拠は学校教育法 17 条と同施行規則 59 条。満 6 歳に達した日の翌日以後の、最初の 4 月 1 日に小学校へ入る。

- 1 月 1 日〜4 月 1 日生まれは 6 年後、4 月 2 日以降の生まれは 7 年後の 4 月に `小1` になる。
- `on` の年度（4 月始まり）で学年を決める。計画の `{ fiscalYear: 2026 }` から変えたのは、`ageAt` と渡し方をそろえるため。年度で求めたいときは、その年の 4 月 1 日を渡す。
- `小1`〜`高3` の外は `null`。中学を出てすぐ高校に入り、留年しないものとする。このことを JSDoc に書く。
- 義務教育学校の 7〜9 年も `中1`〜`中3` とする。
- `on` が `birth` より前なら `RangeError`。

```ts
schoolGrade({ year: 2019, month: 4, day: 1 }, { year: 2026, month: 4, day: 1 }); // '小2'
schoolGrade({ year: 2019, month: 4, day: 2 }, { year: 2026, month: 4, day: 1 }); // '小1'
schoolGrade({ year: 2019, month: 4, day: 2 }, { year: 2026, month: 3, day: 31 }); // null
```

### 和暦の短い書式

| `format` | 年月日 | 年月 | 年だけ |
| --- | --- | --- | --- |
| `'name'`（既定。今と同じ） | `令和6年11月29日` | `令和6年11月` | `令和6年` |
| `'letter'` | `R6.11.29` | `R6.11` | `R6年` |
| `'symbol'` | `㋿6年11月29日` | `㋿6年11月` | `㋿6年` |

- 年だけの `'letter'` に「年」を付けるのは、`R6` だけだと `parseWareki` で読めず、型番などとも紛れるため。
- `gannen` の既定は、`'letter'` だけ `false`（`R1.5.1`）、ほかは今と同じ `true`。`true` を渡せば `R元.5.1` になる。
- `numerals` はどの書式にも効く。`'letter'` と `'kanji'` を合わせると `R六.十一.二十九` になる。
- どの組み合わせも、`parseWareki` で同じ年月日に戻る。
- `format` を省いたときの出力は今と 1 文字も変わらない。ほかの値は `TypeError`。

### 24 時を超える時刻

`25:30` を、翌日の 1 時 30 分として読み書きする。

- `parseTime` が読む形は `25:30` と `25時30分`・`25時`。数字とコロンは全角も読む。時は 1〜2 桁。分は、コロンの形では 2 桁、「分」の形では 1〜2 桁。
- 前後と部分の間の空白（U+0020・U+3000）は許す。数の途中は許さない。
- 時は 0〜47、分は 0〜59。外れたもの、秒や `午後` の付いたもの、読めないものは `null`。
- `dayOffset` は当日が 0、翌日が 1。`24:00` は `{ dayOffset: 1, hour: 0, minute: 0 }`。
- `formatTime` は、時を `dayOffset * 24 + hour` とし、時も分も 2 桁にそろえて `09:05`・`25:30` と書く。
- `formatTime` の引数は `dayOffset` が 0 か 1、`hour` が 0〜23、`minute` が 0〜59 の整数。型が違えば `TypeError`、範囲の外は `RangeError`。`dayOffset` を省けないのは、渡し忘れると 1 日ずれるのに気づけないため。
- 日付に `dayOffset` を足す関数は、この設計では作らない。

```ts
parseTime('25:30'); // { dayOffset: 1, hour: 1, minute: 30 }
parseTime('９時５分'); // { dayOffset: 0, hour: 9, minute: 5 }
parseTime('48:00'); // null
formatTime({ dayOffset: 1, hour: 1, minute: 30 }); // '25:30'
```

## 6. 置き場所

- 公開関数は 1 つずつ `src/date/<関数名>.ts` に置く。
- 日付の検査と `daysInMonth` は `src/_internal/calendar.ts` に置き、`toWareki`・`parseWareki` もそこから使う。元号の表が要らない関数に、表を持ち込まないため。
- `toWareki` のエラーの種類とメッセージは変えない。

## 7. サイズ

- 新しい関数の入口は、それぞれ 1 KB を上限にする。`.size-limit.json` には代表の `ageAt` と `parseTime` を足す。
- 全関数の上限（22 KB）を超えたら、増えた分に合わせて 1 KB 単位で上げる。

## 8. 確かめ方

- 先に失敗するテストを書く。
- 満年齢と学年は、1 日ずつ進めて法令のとおりに数えた結果と、うるう年を含む数年分の誕生日で照合する（設計の時点で、同じ方法で式を確かめた）。1900 年と 2100 年（うるう年でない）も含める。
- 年度と四半期は、始まりの月 12 通りと 12 か月の組み合わせすべて。
- 和暦は、書式 3 つ・`numerals`・`gannen` のすべての組み合わせで `parseWareki` に戻す。元号の境目の前後の日、年だけ、年月だけも含める。今ある `toWareki` のテストは変えずに通す。
- 時刻は、`00:00`〜`47:59` のすべてを往復させ、読めない書き方を名前を付けたテストで確かめる。
- 型の違い、範囲の外、ない日付、引数の順の取り違え。
- 全件テスト、型検査、lint、綴り、`pnpm lint:package`、`pnpm size`、ツリーシェイクのテスト。

## 9. 一緒に直すもの

`src/date/index.ts`、`src/index.ts`（型）、`src/types.ts`、`.size-limit.json`、`bench/functions.bench.ts`、README、計画書、変更記録（minor）。分類は増えないので、`package.json` の `exports` は変えない。

## 10. 参照

- 4 月 1 日生まれの児童生徒の学年について（文部科学省）: https://www.mext.go.jp/a_menu/shotou/shugaku/detail/1422233.htm
- 4 月 1 日生まれの子どもは早生まれ？（参議院法制局）: https://houseikyoku.sangiin.go.jp/column/column011.htm
