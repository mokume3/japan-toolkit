# convert: バイト列のまま文字コードを変える

`japan-toolkit/convert`（例: `japan-toolkit/convert/sjisToUtf8`）

| 変換元 ＼ 変換先 | Shift_JIS     | EUC-JP        | JIS          | UTF-8         |
| ---------------- | ------------- | ------------- | ------------ | ------------- |
| Shift_JIS        | —             | `sjisToEucjp` | `sjisToJis`  | `sjisToUtf8`  |
| EUC-JP           | `eucjpToSjis` | —             | `eucjpToJis` | `eucjpToUtf8` |
| JIS              | `jisToSjis`   | `jisToEucjp`  | —            | `jisToUtf8`   |
| UTF-8            | `utf8ToSjis`  | `utf8ToEucjp` | `utf8ToJis`  | —             |

UTF-16 どうしの変換には、`utf16ToUtf16be`、`utf16ToUtf16le`、`utf16beToUtf16le`、`utf16leToUtf16be`、`utf16beToUtf16`、`utf16leToUtf16` があります。表にない組み合わせ（Shift_JIS → UTF-16 など）は、`encodeUtf16be(decodeSjis(bytes))` のように文字列を経由します。
