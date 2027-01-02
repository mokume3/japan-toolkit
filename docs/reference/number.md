# number: 漢数字と数値の変換

`japan-toolkit/number`（例: `japan-toolkit/number/kanjiToNumber`）

| 関数                         | 内容          | 例                                       |
| ---------------------------- | ------------- | ---------------------------------------- |
| `kanjiToNumber(str)`         | 漢数字 → 数値 | `kanjiToNumber('千二百三十四')` → `1234` |
| `numberToKanji(n, options?)` | 数値 → 漢数字 | `numberToKanji(1234)` → `'千二百三十四'` |

`kanjiToNumber` は、単位を使う書き方（「千二百三十四」）と数字を並べる書き方（「二〇二四」）のどちらも読めます。算用数字・全角数字との混ぜ書き（「1万2千」）と大字（「壱萬弐阡」）も読めます。読めない書き方、空文字列、`Number.MAX_SAFE_INTEGER` を超える値は `NaN` を返します。

```ts
import { kanjiToNumber, numberToKanji } from 'japan-toolkit/number';

kanjiToNumber('二〇二四'); // 2024
kanjiToNumber('1万2千'); // 12000
kanjiToNumber('壱萬弐阡'); // 12000
kanjiToNumber('十百'); // NaN

numberToKanji(1234); // '千二百三十四'
numberToKanji(2024, { style: 'positional' }); // '二〇二四'
numberToKanji(12000, { style: 'daiji' }); // '壱萬弐阡'
```

`numberToKanji` の `style` は 3 つです。`'unit'` は単位を使う書き方（既定）、`'positional'` は数字を並べる書き方、`'daiji'` は大字です。変えられるのは 0 以上 `Number.MAX_SAFE_INTEGER` 以下の整数で、範囲外の数は `RangeError` を投げます。戻り値は `kanjiToNumber` で同じ数に戻ります。オプションの型は `NumberToKanjiOptions` です。
