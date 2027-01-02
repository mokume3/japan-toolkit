# text: URL・Base64 とその他

`japan-toolkit/text`（例: `japan-toolkit/text/urlEncode`）

| 関数                                        | 内容                                       | 例                                                    |
| ------------------------------------------- | ------------------------------------------ | ----------------------------------------------------- |
| `urlEncode(bytes)` / `urlDecode(str)`       | バイト列とパーセントエンコード文字列の変換 | `urlEncode(encodeSjis('日本'))` → `'%93%FA%96%7B'`    |
| `base64Encode(bytes)` / `base64Decode(str)` | バイト列と Base64 文字列の変換             | `base64Encode(encodeUtf8('あ'))` → `'44GC'`           |
| `stringToCode(str)` / `codeToString(codes)` | 文字列と UTF-16 コード単位の配列の変換     | `stringToCode('あa')` → `[12354, 97]`                 |
| `normalizeHyphen(str)`                      | ハイフンに似た文字を半角の `-` にそろえる  | `normalizeHyphen('03−1234－5678')` → `'03-1234-5678'` |

`normalizeHyphen` は、住所・電話番号・番号の欄に使います。長音の `ー`・`ｰ` は、数字の間にあるときだけ `-` にします（`'4ー2ー8 タワー'` → `'4-2-8 タワー'`）。波線（`〜`・`～`）は変えません。文章に使うと、ダッシュ（`――`）も `--` になります。

`TextDecoder` が日本語に対応していない環境向けに、`japan-toolkit/tables` の `installTables()` と、変換表を作れなかったときに投げる `TableUnavailableError` もあります（[使い方](../usage.md#textdecoder-が日本語に対応していない環境)）。
