// Node 20 でビルド成果物（ESM）が動くことを確かめるスモークテスト（検査の中身は smoke-checks.cjs）
// パッケージ名（自己参照）で、package.json の exports を通して読み込む
import { fileURLToPath } from 'node:url';
import E from 'encoding-japanese';
import * as all from 'japan-toolkit';
import { isJisx0208 } from 'japan-toolkit/charset';
import { isJisx0208 as isJisx0208Direct } from 'japan-toolkit/charset/isJisx0208';
import { sjisToUtf8 } from 'japan-toolkit/convert';
import { sjisToUtf8 as sjisToUtf8Direct } from 'japan-toolkit/convert/sjisToUtf8';
import { isSjis } from 'japan-toolkit/detect';
import { detect } from 'japan-toolkit/detect/detect';
import { decodeJis, encodeEucjp } from 'japan-toolkit/encoding';
import { decodeSjis } from 'japan-toolkit/encoding/decodeSjis';
import { encodeSjis } from 'japan-toolkit/encoding/encodeSjis';
import { toHiraganaCase } from 'japan-toolkit/kana';
import { toHiraganaCase as toHiraganaCaseDirect } from 'japan-toolkit/kana/toHiraganaCase';
import { installTables } from 'japan-toolkit/tables';
import { base64Encode } from 'japan-toolkit/text';
import { base64Encode as base64EncodeDirect } from 'japan-toolkit/text/base64Encode';
import runSmoke from './smoke-checks.cjs';

runSmoke({
  format: 'ESM',
  self: fileURLToPath(import.meta.url),
  E,
  all,
  fn: {
    encodeSjis,
    encodeEucjp,
    decodeJis,
    decodeSjis,
    detect,
    sjisToUtf8,
    isSjis,
    isJisx0208,
    toHiraganaCase,
    base64Encode,
    installTables,
  },
  sameEntries: [
    ['sjisToUtf8', sjisToUtf8Direct, sjisToUtf8],
    ['isJisx0208', isJisx0208Direct, isJisx0208],
    ['toHiraganaCase', toHiraganaCaseDirect, toHiraganaCase],
    ['base64Encode', base64EncodeDirect, base64Encode],
  ],
});
