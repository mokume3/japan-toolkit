# id: マイナンバー・法人番号・インボイス登録番号の検査

`japan-toolkit/id`（例: `japan-toolkit/id/isMyNumber`）

| 関数                     | `true` になる文字列                              |
| ------------------------ | ------------------------------------------------ |
| `isMyNumber(str)`        | 半角数字 12 桁で、末尾の検査用数字が合う         |
| `isCorporateNumber(str)` | 半角数字 13 桁で、先頭の検査用数字が合う         |
| `isInvoiceNumber(str)`   | `T` と半角数字 13 桁の形（検査用数字は調べない） |

フォームに入力された番号の打ち間違いを見つけるための関数です。`true` は「形と検算が合う」という意味で、番号が実在するかは確かめません。

```ts
import { isCorporateNumber, isInvoiceNumber, isMyNumber } from 'japan-toolkit/id';

isMyNumber('123456789018'); // true
isMyNumber('123456789012'); // false
isCorporateNumber('7000012050002'); // true
isInvoiceNumber('T7000012050002'); // true
```

- 全角数字・空白・ハイフン・小文字の `t` は `false` です。全角や区切りを許すときは、`toHankakuCase(input).replace(/[\s\-\u2010-\u2015\u2212ーｰ]/g, '')` のように直してから渡し、直した文字列のほうを保存します（`toHankakuCase` は `japan-toolkit/kana` にあります）。日本語入力では、ハイフンの代わりに長音「ー」やマイナス「−」が入りやすいので、それらも除きます。小文字の `t` も許すときは、さらに `.toUpperCase()` を付けます。
- 文字列でない値は `TypeError` を投げます。マイナンバーは 0 で始まることがあり、数値にすると先頭の 0 が消えるためです。
- 1 桁の打ち間違いのうち、`isMyNumber` は約 1.7%、`isCorporateNumber` は約 2.1% を見逃します（乱数で作った番号 2 万件ずつで計測）。法人番号は、先頭以外の桁の 0 と 9 の打ち間違いを見つけられません。
- `isInvoiceNumber` は形だけを調べます。個人事業者などの番号に検査用数字があるとは、国税庁の説明に書かれていないためです。相手が法人と分かっているときは、`isCorporateNumber(str.slice(1))` でも調べられます。
