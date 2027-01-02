# 開発の手引き

Node.js と pnpm の版は [proto](https://moonrepo.dev/proto) で固定しています（`.prototools`）。

```sh
proto use      # .prototools の Node.js と pnpm を入れる
pnpm install   # 依存を入れ、lefthook の Git フックを登録する
pnpm test      # Node.js でテスト（ブラウザは pnpm test:browser）
pnpm coverage  # テストを実行し、通っていない行・分岐を表示（下回ってはいけない割合は vitest.config.ts）
pnpm lint      # oxlint（型情報を使うルールは tsrs で実行する）
pnpm format    # oxfmt で整形（確認だけなら pnpm format:check）
pnpm spell     # cspell で綴りを検査（単語は cspell.json に足す）
pnpm lint:package  # ビルドして publint と arethetypeswrong で公開物の exports・型解決を検査
```

- コミット時に、lefthook が変更したファイルを oxfmt で整形し、oxlint と cspell で検査します。push 時には型検査とテストを実行します。
- Claude Code 向けのコードの書き方は `CLAUDE.md`、共有の設定（よく使う検査コマンドの許可と、編集したファイルを整形・lint するフック）は `.claude/settings.json` にあります。
- 関数を足すときの手順:
  1. `src/<分類>/<関数名>.ts` を作り、JSDoc を書く。`@example` は 1 行に 1 つ、`呼び出し; // 結果` の形で書く（`test/examples.test.ts` が実行して結果を確かめる。バイト列の結果は `Uint8Array [0x82, 0xa0]` と書く）
  2. 隣に `<関数名>.spec.ts` を書く
  3. `src/<分類>/index.ts` に 1 行足し、`docs/reference/<分類>.md` に説明を書く
  4. `pnpm test` で、ずれの検出テスト（`test/structure.test.ts`）と例のテストが通ることを確かめる
- 利用者に影響する変更には `pnpm changeset` で変更内容を書き添えます。
- テストは乱数のバイト列でも encoding.js と出力を照らし合わせます。通常は種が固定ですが、`.github/workflows/fuzz.yml` が毎晩、違う種で件数を 200 倍にして走らせます。失敗したときは、ジョブの概要に出るコマンド（`MOJI_FUZZ_SEED` と `MOJI_FUZZ_SCALE` を付けて vitest を実行する）で同じ入力を再現できます。
- 固定電話の市外局番の表は、リリースの前に総務省の「[電気通信番号指定状況](https://www.soumu.go.jp/main_sosiki/joho_tsusin/top/tel_number/number_shitei.html)」を見て、固定電話の Excel の日付が `scripts/data/phone-areas.txt` の先頭と違っていれば作り直します。Excel 9 個を作業用のフォルダに置き、`scripts/extract-phone-areas.py`（使い方はファイルの先頭）と `pnpm gen:phone` を順に実行します。
- 祝日の計算は、内閣府の資料の控え（`scripts/data/syukujitsu.csv`）と `test/holiday-data.test.ts` で照合します。`.github/workflows/holidays.yml` が毎月 5 日に資料を取り直し、控えと違えば失敗します（翌年の祝日は 2 月に載ります）。失敗したら、次の順に直します。
  1. `pnpm exec tsx scripts/check-holidays.ts --write` で控えを新しくし、`docs/reference/date.md` の取得日と範囲を直す
  2. `pnpm test` が通れば、計算は正しいので控えだけをコミットする。公開は要らない
  3. 通らなければ、`src/_internal/holiday.ts` の規則を直し、変更記録を添えて公開する
- 依存の更新は Dependabot が毎週月曜に PR で届けます（公開から 3 日たった版だけ）。`encoding-japanese` は出力を合わせる基準の版なので対象外です。

## リリース

リリースは `.github/workflows/release.yml` が行います。

1. 変更記録（`.changeset/*.md`）が main に入ると、版と CHANGELOG を上げる「リリース PR」が作られる
2. リリース PR をマージすると、`pnpm release` で公開物を検査してから npm に公開し、Git のタグと GitHub のリリースを作る

npm の認証はトークンを置かず、Trusted Publishing（GitHub の OIDC）で行います。ワークフローを動かす前に、次の準備が要ります。

1. 最初の版だけは手元から公開する（Trusted Publishing は npm 上にパッケージがないと設定できないため）。`pnpm version-packages` で版を上げてコミットし、`npm login` してから `pnpm release` を実行する
2. npmjs.com のパッケージ設定で、Trusted Publisher に GitHub Actions（リポジトリ `mokume3/japan-toolkit`、ワークフロー `release.yml`）を登録する
3. GitHub のリポジトリ設定の Actions > General で、「Allow GitHub Actions to create and approve pull requests」を有効にする
4. リポジトリの変数（Settings > Secrets and variables > Actions > Variables）に `RELEASE_ENABLED` = `true` を足す

非公開のリポジトリからは、npm の provenance（どのコミットから作ったかの証明）は付きません。リポジトリを公開すると自動で付きます。
