# サイズ

その関数だけを import してバンドル・minify・gzip した後の値です（`pnpm size`、size-limit）。

| 用途                                      |   サイズ |   上限 |
| ----------------------------------------- | -------: | -----: |
| `encodeSjis` だけ                         |  1.63 KB |   3 KB |
| `encodeSjis`（関数ごとの入口から）        |  1.64 KB |   3 KB |
| `decodeSjis` だけ                         |  1.38 KB |   2 KB |
| `detect` だけ                             |  1.50 KB |   2 KB |
| `isJisx0208` だけ                         |  1.50 KB |   2 KB |
| `isJisx0213` だけ                         |  4.75 KB |   6 KB |
| `sjisToUtf8`（関数ごとの入口から）        |  1.67 KB |   3 KB |
| `isJisLevel2`（関数ごとの入口から）       |  1.33 KB |   2 KB |
| `isKatakana`（関数ごとの入口から）        |  0.44 KB |   1 KB |
| `toHankanaCase`（関数ごとの入口から）     |  0.95 KB |   1 KB |
| `kanaToRomaji`（関数ごとの入口から）      |  2.05 KB | 2.5 KB |
| `kanjiToNumber`（関数ごとの入口から）     |  0.63 KB |   1 KB |
| `parseWareki`（関数ごとの入口から）       |  1.40 KB |   2 KB |
| `base64Encode`（関数ごとの入口から）      |  0.71 KB |   1 KB |
| `ageAt`（関数ごとの入口から）             |  0.57 KB |   1 KB |
| `holidayName`（関数ごとの入口から）       |  1.33 KB |   2 KB |
| `addBusinessDays`（関数ごとの入口から）   |  1.71 KB | 2.5 KB |
| `parseTime`（関数ごとの入口から）         |  0.39 KB |   1 KB |
| `isMyNumber`（関数ごとの入口から）        |  0.21 KB |   1 KB |
| `formatPostalCode`（関数ごとの入口から）  |  0.32 KB |   1 KB |
| `splitPrefecture`（関数ごとの入口から）   |  0.53 KB |   1 KB |
| `formatPhoneNumber`（関数ごとの入口から） |  1.43 KB |   4 KB |
| 全関数（`japan-toolkit/tables` を除く）   | 23.79 KB |  24 KB |
| `japan-toolkit/tables`                    | 15.54 KB |  29 KB |

文字コードの変換表は `TextDecoder` から実行時に作るため、表のデータはバンドルに入りません。
