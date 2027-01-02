# address: 郵便番号と都道府県

`japan-toolkit/address`（例: `japan-toolkit/address/formatPostalCode`）

| 関数                     | 内容                                  | 例                                                                             |
| ------------------------ | ------------------------------------- | ------------------------------------------------------------------------------ |
| `formatPostalCode(str)`  | 郵便番号を `123-4567` の形にする      | `formatPostalCode('〒１２３４５６７')` → `'123-4567'`                          |
| `splitPrefecture(str)`   | 住所の先頭から都道府県を切り出す      | `splitPrefecture('京都府京都市')` → `{ prefecture: '京都府', rest: '京都市' }` |
| `prefectureToCode(name)` | 都道府県の名前 → コード（JIS X 0401） | `prefectureToCode('東京都')` → `'13'`                                          |
| `codeToPrefecture(code)` | コード → 都道府県の名前               | `codeToPrefecture('13')` → `'東京都'`                                          |

どの関数も、読めない書き方や当たらない値には `null` を返し、文字列でない値には `TypeError` を投げます。

- `formatPostalCode` は、全角数字、先頭の `〒`、前後の空白、ハイフンの揺れ（`－`・`−`・`ー` など）やハイフンなしを読みます。後ろに住所が続くものは読めません。番号が実在するかは調べません。
- `splitPrefecture` は、正式な名前（「東京都」）で始まるときだけ切り出します。「東京」のような略した名前や、都道府県を省いた住所は `null` です。
- 都道府県コードは `'01'`〜`'47'` の 2 桁の文字列です。数値にすると先頭の 0 が消えるので受け取りません。型は `Prefecture`・`PrefectureCode` です。
