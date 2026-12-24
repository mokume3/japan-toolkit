// Node 20 で CJS から require() でビルド成果物（ESM）を読み込めることを確かめるスモークテスト（検査の中身は smoke-checks.cjs）。
// CJS のビルドは出さず、CJS の利用者は Node.js の require(esm)（20.19・22.12 以降）で読み込む
// パッケージ名（自己参照）で、package.json の exports を通して読み込む
const E = require('encoding-japanese');
const all = require('japan-toolkit');
const { isJisx0208 } = require('japan-toolkit/charset');
const { isJisx0208: isJisx0208Direct } = require('japan-toolkit/charset/isJisx0208');
const { sjisToUtf8 } = require('japan-toolkit/convert');
const { sjisToUtf8: sjisToUtf8Direct } = require('japan-toolkit/convert/sjisToUtf8');
const { isSjis } = require('japan-toolkit/detect');
const { detect } = require('japan-toolkit/detect/detect');
const { decodeJis, encodeEucjp } = require('japan-toolkit/encoding');
const { decodeSjis } = require('japan-toolkit/encoding/decodeSjis');
const { encodeSjis } = require('japan-toolkit/encoding/encodeSjis');
const { toHiraganaCase } = require('japan-toolkit/kana');
const { toHiraganaCase: toHiraganaCaseDirect } = require('japan-toolkit/kana/toHiraganaCase');
const { installTables } = require('japan-toolkit/tables');
const { base64Encode } = require('japan-toolkit/text');
const { base64Encode: base64EncodeDirect } = require('japan-toolkit/text/base64Encode');
const runSmoke = require('./smoke-checks.cjs');

runSmoke({
  format: 'CJS',
  self: __filename,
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
