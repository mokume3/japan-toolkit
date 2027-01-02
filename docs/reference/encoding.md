# encoding: 文字列とバイト列の変換

`japan-toolkit/encoding`（例: `japan-toolkit/encoding/encodeSjis`）

| 文字コード                 | 文字列 → バイト列            | バイト列 → 文字列      |
| -------------------------- | ---------------------------- | ---------------------- |
| Shift_JIS                  | `encodeSjis(str, options?)`  | `decodeSjis(bytes)`    |
| EUC-JP                     | `encodeEucjp(str, options?)` | `decodeEucjp(bytes)`   |
| JIS（ISO-2022-JP）         | `encodeJis(str, options?)`   | `decodeJis(bytes)`     |
| UTF-8                      | `encodeUtf8(str)`            | `decodeUtf8(bytes)`    |
| UTF-16（BOM で向きを判定） | `encodeUtf16(str, { bom? })` | `decodeUtf16(bytes)`   |
| UTF-16BE                   | `encodeUtf16be(str)`         | `decodeUtf16be(bytes)` |
| UTF-16LE                   | `encodeUtf16le(str)`         | `decodeUtf16le(bytes)` |

`options.fallback` は、変換先にない文字の扱いです。既定では `?` に置き換えます。`'html-entity'`（`&#8364;`）、`'html-entity-hex'`（`&#x20ac;`）、`'ignore'`（捨てる）、`'error'`（例外を投げる）を指定できます。

`findUnencodable(str, encoding)` は、指定した文字コード（`'SJIS'`・`'EUCJP'`・`'JIS'`）で表せない文字と、その位置を返します。書き出す前に、使えない文字を入力欄で知らせるときに使います。

```ts
import { findUnencodable } from 'japan-toolkit/encoding';

findUnencodable('寿司🍣です', 'SJIS'); // [{ char: '🍣', index: 2 }]
findUnencodable('髙橋①', 'SJIS'); // []
```

- 結果は、`encodeSjis` などが既定で `?` に置き換える文字と一致します。Shift_JIS は Windows-31J 相当なので、`髙` や `①` は表せる文字です。JIS X 0208 に限るときは `isJisx0208` を使います。
- `index` は UTF-16 の単位なので、`str.slice` や入力欄の選択範囲にそのまま渡せます。
- 型は `UnencodableTarget`（文字コード）と `UnencodableChar`（結果の 1 件）です。
