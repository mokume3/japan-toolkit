# detect: 文字コードの判定

`japan-toolkit/detect`（例: `japan-toolkit/detect/detect`）

- `detect(bytes, candidates?)`: 文字コード名（`'SJIS'`、`'UTF8'` など）を返します。どれにも当たらなければ `false` です。`candidates` で、調べる候補と順番を指定できます。
- `isXxx(bytes)`: バイト列がその文字コードの規則に合えば `true` を返します。`isSjis`・`isEucjp`・`isJis`・`isUtf8`・`isUtf16`・`isUtf16be`・`isUtf16le`・`isUtf32`・`isAscii`・`isBinary` があります。
