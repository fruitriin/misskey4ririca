# misskey-narikiri

[Misskey](https://github.com/misskey-dev/misskey) の個人フォーク（`kokoisan/misskey-narikiri`）。本家に追従しつつ、自インスタンスの利用者向けの機能をフラグ付きで追加する。

- フォーク名: **misskey-narikiri**
- 運用: 1人。本家への PR は前提にしない。このリポジトリへの PR は受け付けない
- 本家への問い合わせはしない
- ライセンス: AGPL-3.0-only（新規ファイルにも同じ SPDX ヘッダーを付ける）
- 稼働中のバージョンのソース URL は、そのとき動いているタグに向ける

## ベース

- 土台タグ: `2026.12.1`
- 土台SHA: `b2288ac86dc302c38b4833433da99384fcdc846e`
- 更新日: 2026-12-28

土台は **最新安定版リリースタグのコミット**。`upstream/master` の先端はタグより先行する（未リリースの変更を含み得る）ので土台にしない。
`main` は `upstream/master` のミラー（fast-forward のみ、コミット禁止）。

## バージョン

- フォークのリリースバージョンと git タグは `<土台タグ>-narikiri.<連番>` にする
  - 最初のリリース: `2026.12.1-narikiri.1`
  - 同じ土台での修正: `2026.12.1-narikiri.2`
  - 土台を更新したら連番は 1 に戻す: `2027.1.0-narikiri.1`
- `package.json` と `packages/misskey-js/package.json` の `version` を同じ値にし、`Fork-Release: <タグ>` のコミットに同じ名前のタグを打つ
- `-narikiri.N` は SemVer のプレリリース表記なので、nodeinfo やバージョン比較では土台タグ `2026.12.1` より前の版として扱われる。実際の土台は `FORK_BASE_TAG` と `fork_meta.base_version` で判定する
- 未リリースの変更は version を変えない（次のリリースまで最後のリリースバージョンのまま）

## 機能一覧

<!-- fork:features:start -->
| ID | 名前 | フラグ | スコープ | 状態 | 連合への露出 | 変更した本家ファイル | migration | 削除・還元条件 |
|---|---|---|---|---|---|---|---|---|
| `avatar-decoration-federation` | アバターデコレーションの連合（API ポーリング・非同期オンデマンド同期） | `avatar_decoration_federation` | backend | experimental | 受信のみ | `packages/backend/src/core/QueueModule.ts`<br>`packages/backend/src/core/activitypub/models/ApPersonService.ts`<br>`packages/backend/src/core/entities/UserEntityService.ts`<br>`packages/backend/src/postgres.ts`<br>`packages/backend/src/queue/QueueProcessorModule.ts`<br>`packages/backend/src/queue/QueueProcessorService.ts`<br>`packages/backend/src/queue/const.ts` | `1798181966785-ForkRemoteAvatarDecoration.js`<br>`1798459869921-ForkAvatarDecorationSync.js` | 本家に同等の連合機能が入ったら削除 |
| `remote-avatar-url-sync` | リモートファイル整理時のアバター・バナー URL 同期 | `remote_avatar_url_sync` | backend | experimental | なし | `packages/backend/src/core/DriveService.ts`<br>`packages/backend/src/queue/processors/CleanRemoteFilesProcessorService.ts` | なし | 本家に同等の修正が入ったら削除 |
| `annual-recap` | 年末振り返り（集計・画像生成・共有） | `annual_recap` | backend+frontend | experimental | なし | `packages/backend/src/server/api/endpoint-list.ts`<br>`packages/frontend/src/pages/settings/index.vue`<br>`packages/frontend/src/pages/timeline.vue`<br>`packages/frontend/src/router.definition.ts` | `1798555000000-ForkAnnualRecap.js` | 本家に同等の機能が入ったら削除 |
| `translation-providers` | 複数翻訳プロバイダ（Azure・PLaMo・Gemini） | `translation_providers` | backend+frontend | experimental | なし | `packages/backend/src/core/entities/MetaEntityService.ts`<br>`packages/backend/src/server/api/endpoint-list.ts`<br>`packages/backend/src/server/api/endpoints/notes/translate.ts`<br>`packages/frontend/src/components/MkNote.vue`<br>`packages/frontend/src/components/MkNoteDetailed.vue`<br>`packages/frontend/src/pages/admin/external-services.vue`<br>`packages/frontend/src/pages/admin/overview.vue`<br>`packages/frontend/src/utility/get-note-menu.ts` | `1798556000000-ForkTranslationProviders.js` | 本家に同等の複数プロバイダ対応が入ったら削除 |
| `quote-tab` | 引用タブの分離 | `quote_tab` | backend+frontend | experimental | なし | `packages/backend/src/server/api/endpoint-list.ts`<br>`packages/frontend/src/components/MkNoteDetailed.vue` | なし | 本家に同等の引用タブが入ったら削除 |
| `remote-custom-emoji-reaction` | リモートカスタム絵文字へのリアクション | `remote_custom_emoji_reaction` | backend+frontend | experimental | 送信あり | `packages/backend/src/core/ReactionService.ts`<br>`packages/backend/src/core/activitypub/ApRendererService.ts`<br>`packages/frontend/src/components/MkReactionsViewer.reaction.vue` | なし | 本家に同等の機能が入ったら削除 |
| `fxtwitter-embed` | FxTwitter 経由の X（Twitter）埋め込み | `fxtwitter_embed` | backend+frontend | experimental | なし | `packages/backend/src/server/FileServerService.ts`<br>`packages/frontend/src/components/MkUrlPreview.vue` | なし | 本家に同等の埋め込みが入ったら削除 |
| `reaction-stats` | リアクション統計 | `reaction_stats` | backend+frontend | experimental | なし | `packages/backend/src/server/api/endpoint-list.ts`<br>`packages/frontend/src/pages/settings/index.vue`<br>`packages/frontend/src/router.definition.ts` | なし | 本家に同等の統計画面が入ったら削除 |
| `advanced-note-search` | 高度なノート検索と検索 URL 共有 | `advanced_note_search` | backend+frontend | experimental | なし | `packages/backend/src/core/SearchService.ts`<br>`packages/backend/src/server/api/endpoint-list.ts`<br>`packages/frontend/src/pages/search.note.vue`<br>`packages/frontend/src/pages/search.vue`<br>`packages/frontend/src/router.definition.ts` | なし | 本家に同等の検索条件・URL 共有が入ったら削除 |
| `multipart-upload` | 大容量ファイルのマルチパートアップロード | `multipart_upload` | backend+frontend | experimental | なし | `packages/backend/src/core/DriveService.ts`<br>`packages/backend/src/server/api/endpoint-list.ts`<br>`packages/frontend/src/utility/drive.ts` | `1798557000000-ForkMultipartUpload.js` | 本家に同等のマルチパートアップロードが入ったら削除 |
| `avatar-decoration-import` | アバターデコレーションの検索とリモート装飾インポート | `avatar_decoration_import` | backend+frontend | experimental | 受信のみ | `packages/backend/src/server/api/endpoint-list.ts`<br>`packages/frontend/src/pages/avatar-decorations.vue` | `1798558000000-ForkAvatarDecorationImport.js` | 本家に同等のリモート装飾インポートが入ったら削除 |
| `signup-ip-restriction` | IP インテリジェンスと新規登録時の国・VPN 制限 | `signup_ip_restriction` | backend+frontend | experimental | なし | `packages/backend/src/server/api/SignupApiService.ts`<br>`packages/backend/src/server/api/endpoint-list.ts`<br>`packages/frontend/src/pages/admin/security.vue` | `1798559000000-ForkSignupIpRestriction.js` | 本家に同等の登録 IP 制限が入ったら削除 |
| `enhanced-email-validation` | 強化された Active Email Validation（DNS/MX/SPF/DMARC） | `enhanced_email_validation` | backend+frontend | experimental | なし | `packages/backend/src/core/email/EmailService.ts` | なし | 本家に同等のメール検証が入ったら削除 |
<!-- fork:features:end -->

## フラグ一覧

<!-- fork:flags:start -->
| フラグ | 環境変数 | 既定 | 説明 |
|---|---|---|---|
| `avatar_decoration_federation` | `MISSKEY_FORK_AVATAR_DECORATION_FEDERATION` | OFF | リモートユーザーのアバターデコレーションを API ポーリングで取得する |
| `remote_avatar_url_sync` | `MISSKEY_FORK_REMOTE_AVATAR_URL_SYNC` | OFF | リモートファイル整理時にアバター・バナーの URL を同期する |
| `annual_recap` | `MISSKEY_FORK_ANNUAL_RECAP` | OFF | 年末振り返りの集計・画像生成・共有を有効にする |
| `translation_providers` | `MISSKEY_FORK_TRANSLATION_PROVIDERS` | OFF | DeepL 以外の翻訳プロバイダ（Azure・PLaMo・Gemini）を管理画面で設定できるようにする |
| `quote_tab` | `MISSKEY_FORK_QUOTE_TAB` | OFF | ノート詳細で引用リノートを独立した引用タブに表示する |
| `remote_custom_emoji_reaction` | `MISSKEY_FORK_REMOTE_CUSTOM_EMOJI_REACTION` | OFF | ノートに付いているリモートカスタム絵文字リアクションを同じ絵文字で押し返せるようにする |
| `fxtwitter_embed` | `MISSKEY_FORK_FXTWITTER_EMBED` | OFF | X（Twitter）の URL プレビューを FxTwitter 経由のブラウザ埋め込みに置き換える |
| `reaction_stats` | `MISSKEY_FORK_REACTION_STATS` | OFF | 自分のリアクションとサーバー全体のリアクション統計を表示する |
| `advanced_note_search` | `MISSKEY_FORK_ADVANCED_NOTE_SEARCH` | OFF | 公開範囲・添付・CW・日時などを組み合わせた高度なノート検索と検索 URL 共有を有効にする |
| `multipart_upload` | `MISSKEY_FORK_MULTIPART_UPLOAD` | OFF | 95MB を超えるファイルのマルチパートアップロードを有効にする |
| `avatar_decoration_import` | `MISSKEY_FORK_AVATAR_DECORATION_IMPORT` | OFF | 連合先から流れてきたアバターデコレーションを管理者が一覧からインポートできるようにする |
| `signup_ip_restriction` | `MISSKEY_FORK_SIGNUP_IP_RESTRICTION` | OFF | 新規登録時に IP インテリジェンスによる国・VPN・Tor 等の制限を行う |
| `enhanced_email_validation` | `MISSKEY_FORK_ENHANCED_EMAIL_VALIDATION` | OFF | DNS/MX/SPF/DMARC/使い捨てドメインによる強化メール検証を行う |
<!-- fork:flags:end -->

## 変更した本家ファイル

<!-- fork:upstream-files:start -->
- `packages/backend/migration/1798181966785-ForkRemoteAvatarDecoration.js`（機能: `avatar-decoration-federation`）
- `packages/backend/migration/1798459869921-ForkAvatarDecorationSync.js`（機能: `avatar-decoration-federation`）
- `packages/backend/migration/1798555000000-ForkAnnualRecap.js`（機能: `annual-recap`）
- `packages/backend/migration/1798556000000-ForkTranslationProviders.js`（機能: `translation-providers`）
- `packages/backend/migration/1798557000000-ForkMultipartUpload.js`（機能: `multipart-upload`）
- `packages/backend/migration/1798558000000-ForkAvatarDecorationImport.js`（機能: `avatar-decoration-import`）
- `packages/backend/migration/1798559000000-ForkSignupIpRestriction.js`（機能: `signup-ip-restriction`）
- `packages/backend/src/core/DriveService.ts`（機能: `multipart-upload`, `remote-avatar-url-sync`）
- `packages/backend/src/core/QueueModule.ts`（機能: `avatar-decoration-federation`）
- `packages/backend/src/core/ReactionService.ts`（機能: `remote-custom-emoji-reaction`）
- `packages/backend/src/core/SearchService.ts`（機能: `advanced-note-search`）
- `packages/backend/src/core/activitypub/ApRendererService.ts`（機能: `remote-custom-emoji-reaction`）
- `packages/backend/src/core/activitypub/models/ApPersonService.ts`（機能: `avatar-decoration-federation`）
- `packages/backend/src/core/email/EmailService.ts`（機能: `enhanced-email-validation`）
- `packages/backend/src/core/entities/MetaEntityService.ts`（機能: `translation-providers`）
- `packages/backend/src/core/entities/UserEntityService.ts`（機能: `avatar-decoration-federation`）
- `packages/backend/src/postgres.ts`（機能: `avatar-decoration-federation`）
- `packages/backend/src/queue/QueueProcessorModule.ts`（機能: `avatar-decoration-federation`）
- `packages/backend/src/queue/QueueProcessorService.ts`（機能: `avatar-decoration-federation`）
- `packages/backend/src/queue/const.ts`（機能: `avatar-decoration-federation`）
- `packages/backend/src/queue/processors/CleanRemoteFilesProcessorService.ts`（機能: `remote-avatar-url-sync`）
- `packages/backend/src/server/FileServerService.ts`（機能: `fxtwitter-embed`）
- `packages/backend/src/server/api/SignupApiService.ts`（機能: `signup-ip-restriction`）
- `packages/backend/src/server/api/endpoint-list.ts`（機能: `advanced-note-search`, `annual-recap`, `avatar-decoration-import`, `multipart-upload`, `quote-tab`, `reaction-stats`, `signup-ip-restriction`, `translation-providers`）
- `packages/backend/src/server/api/endpoints/notes/translate.ts`（機能: `translation-providers`）
- `packages/frontend/src/components/MkNote.vue`（機能: `translation-providers`）
- `packages/frontend/src/components/MkNoteDetailed.vue`（機能: `quote-tab`, `translation-providers`）
- `packages/frontend/src/components/MkReactionsViewer.reaction.vue`（機能: `remote-custom-emoji-reaction`）
- `packages/frontend/src/components/MkUrlPreview.vue`（機能: `fxtwitter-embed`）
- `packages/frontend/src/pages/admin/external-services.vue`（機能: `translation-providers`）
- `packages/frontend/src/pages/admin/overview.vue`（機能: `translation-providers`）
- `packages/frontend/src/pages/admin/security.vue`（機能: `signup-ip-restriction`）
- `packages/frontend/src/pages/avatar-decorations.vue`（機能: `avatar-decoration-import`）
- `packages/frontend/src/pages/search.note.vue`（機能: `advanced-note-search`）
- `packages/frontend/src/pages/search.vue`（機能: `advanced-note-search`）
- `packages/frontend/src/pages/settings/index.vue`（機能: `annual-recap`, `reaction-stats`）
- `packages/frontend/src/pages/timeline.vue`（機能: `annual-recap`）
- `packages/frontend/src/router.definition.ts`（機能: `advanced-note-search`, `annual-recap`, `reaction-stats`）
- `packages/frontend/src/utility/drive.ts`（機能: `multipart-upload`）
- `packages/frontend/src/utility/get-note-menu.ts`（機能: `translation-providers`）
<!-- fork:upstream-files:end -->

---

## ブランチとコミット

- `upstream` = misskey-dev/misskey、`origin` = kokoisan/misskey-narikiri
- `main` = `upstream/master` のミラー。コミット禁止
- `fork` = 土台 + フォークのコミット群。本家追従時は新しい安定版タグへ rebase する
- `feat/<機能ID>` = `fork` から切る作業ブランチ
- コミットの author / committer は `kokoi <328708804+kokoisan@users.noreply.github.com>` に揃える（このリポジトリのローカル `git config` に設定済み。グローバルの設定には依存しない）
- 公開済みの履歴を書き換えた場合はタグも付け替え、`--force-with-lease` で force push する。`pre-rebase-*` などの保存用タグは残す
- 履歴は線形に保つ（マージコミット禁止）
- rebase 前に現在の先端へタグを打ち、`git push --force-with-lease`、`git range-diff` で意図しない差分がないか確認する

コミットは「基盤 → 機能A → 機能B → リリース」の順。1コミットに付ける trailer は次のいずれか1種類だけ。

| trailer | 用途 |
|---|---|
| `Fork-Feature: <ID>` | 機能の実装・台帳更新。`docs/fork/features.json` に同じ ID の項目が必要 |
| `Fork-Infra: <要約>` | 基盤・管理ファイル・台帳スクリプト・CI の整備 |
| `Fork-Release: <タグ>` | `package.json` と `packages/misskey-js/package.json` の version 変更（version 以外は変えない）とリリース履歴の更新 |

機能開発の手順:

1. `fork/` と許可リストに実装し、`docs/fork/features.json` に項目を追加して `Fork-Feature: <ID>` でコミット
2. `node scripts/fork/ledger.mjs --write` で FORK.md を更新し、同じ `Fork-Feature: <ID>` でコミット
3. `node scripts/fork/check.mjs` が通ることを確認
4. push はユーザーから明示的な指示があるまで行わない

### 他フォークからの取り込み

- `fork` から `feat/<機能ID>` を切り、他フォークのコミットは `git cherry-pick -x <SHA>` で取り込む
- コミットメッセージに取り込み元のフォーク URL と元コミットを残す
- そのまま載せず、このリポジトリのルールへ合わせる
  - `packages/*/src/fork/**` へ寄せ、本家ファイルの変更は許可リストに収める
  - 機能フラグを `packages/backend/src/fork/flags.ts` に追加し、既定 OFF にする
  - `docs/fork/features.json` と `FORK.md` の台帳、削除条件を更新する
  - SPDX、依存追加、ライセンス、migration の後方互換を確認する
  - `Fork-Feature` / `Fork-Infra` の trailer と author を揃え、検証を通す
- 複数機能は `fork` に線形に積む。必要ならリリース前の取り込みブランチを置き、リリース時に fast-forward する

### リリーストレインとフラグ有効化

本番の停止・バックアップ・migration は機能ごとではなく、リリース単位でまとめて行う。

- 未リリースの変更を次の `-narikiri.N` にまとめ、`Fork-Release` コミットとタグを1回作る
- 本番にはリリースタグをデプロイする。他フォークのコミットを本番へ直接 cherry-pick しない
- リリース時は新機能をフラグ既定 OFF のままコードと migration だけ入れる
- フラグ有効化はリリース後、機能ごとに `MISSKEY_FORK_*` を設定して再起動するだけで行う（同じビルドなので DB バックアップ・migration は不要）
- 有効化したフラグは稼働中の設定として記録し、切り戻し時はそのリリースで有効なフラグだけを使う

## パスの区分

| 区分 | パス | ルール |
|---|---|---|
| フォーク領域 | `packages/backend/src/fork/**`、`packages/frontend/src/fork/**`、`packages/frontend/test/unit/fork/**`、`packages/frontend-shared/src/fork/**` | 自由に変更可 |
| 機能許可リスト | `packages/backend/src/server/api/endpoint-list.ts`、`packages/backend/src/postgres.ts`、`packages/backend/src/server/api/endpoints/meta.ts`、`packages/backend/src/core/activitypub/models/ApPersonService.ts`、`packages/backend/src/core/entities/UserEntityService.ts`、`packages/backend/src/queue/const.ts`、`packages/backend/src/core/QueueModule.ts`、`packages/backend/src/queue/QueueProcessorModule.ts`、`packages/backend/src/queue/QueueProcessorService.ts`、`packages/backend/migration/`（新規追加のみ） | `Fork-Feature` で変更可。変更は台帳に自動で載る |
| 台帳 | `FORK.md`、`docs/fork/features.json` | `Fork-Feature` / `Fork-Infra` / `Fork-Release` で変更可 |
| 基盤 | `docs/fork/**`（features.json 以外）、`scripts/fork/**`、`.github/workflows/fork*`、`README.md` | `Fork-Infra` のみ |
| 基盤許可リスト | `packages/backend/src/postgres.ts`（起動ガードのフック）、`packages/backend/migration/`（新規追加のみ、フォーク基盤用） | `Fork-Infra` で変更可 |
| version | `package.json`、`packages/misskey-js/package.json` の `version` | `Fork-Release` のみ。version 以外の変更は不可 |
| 生成物 | `packages/misskey-js/src/autogen/**`、`packages/misskey-js/etc/**` | **どのコミットでも変更禁止**。全 OFF で再生成して本家と同一に保つ（比較ではバージョン表記のみ除外） |
| その他 | 上記以外の本家ファイル | 変更禁止 |

- 許可リストの変更は `scripts/fork/config.mjs` を `Fork-Infra` で編集する
- エンドポイント登録は `endpoint-list.ts` に fork 側モジュールを re-export する1行を足すだけにし、登録処理やスキーマは fork 側でまとめる（本家の Rolldown プラグインは `export * as ... from` 形式のみ受け付ける）
- 独自エンドポイントの型・ドキュメントは `packages/frontend/src/fork/` などに手書きする
- migration のファイル名は `packages/backend/migration/<13桁タイムスタンプ>-<英数>.js`。タイムスタンプは土台の最新より新しくする

## フラグ

- 定義は `packages/backend/src/fork/flags.ts` の1箇所。環境変数 `MISSKEY_FORK_<NAME>` で起動時に読む
- **コード上の既定値は常に OFF**。ON にするのは環境変数のみ
- 未知の `MISSKEY_FORK_*` や解釈できない値は起動エラー（打ち間違い検知）
- 全フラグがキルスイッチ。OFF の独自エンドポイントは未登録とし、API 一覧にも出さない
- フロントへは `meta.fork` で通知。全 OFF ならフィールド自体を出さない
- 分岐は機能の入り口のみ。OFF のとき本家と挙動・レスポンスが同一になること
- フラグには削除条件を決め、不要になったら消す

## 連合・API 互換

- ローカル向け機能は「新規テーブル + 新規エンドポイント + 新規 UI」で完結させる
- ローカル専用データをノートの ActivityPub 表現（本文・添付・投票など）に出さない
- 既存エンドポイントのスキーマ変更、既存 ActivityPub タイプの意味変更は禁止。追加は任意フィールドか新エンドポイントのみ
- nodeinfo の software name は `misskey` のまま。`meta` への追加は任意フィールドのみ
- 機能ごとに連合への露出（なし / 受信のみ / 送信あり）を `features.json` の `federation` に記録する
- ON/OFF がインスタンスごとに混在しても壊れないこと

## DB

- fork の migration は**フォーク用テーブルの作成・変更と、フォーク用テーブル内の管理行の更新のみ**。本家テーブルへのカラム追加・変更・データ更新はしない
- 既存テーブルへの外部キーには `ON DELETE CASCADE` か `SET NULL` を付ける（本家コードでのユーザー・ノート削除を失敗させない）
- 適用済み migration の名前・タイムスタンプは変えない。migration は追加のみで、変更・削除は CI が拒否する
- フォーク用テーブルへの後からのカラム追加も nullable か default 付きにし、1つ前のフォークタグが読める形を保つ
- フォーク独自の Redis データは本家コードが読めるか確認する
- 土台バージョンは `fork_meta` テーブル（`key = 'base_version'`）に記録する。起動時に DB の値とビルドの `FORK_BASE_TAG`（`packages/backend/src/fork/base-version.ts`）を比較し、不一致・未記録なら起動を中止する（`NODE_ENV=test` を除く）。土台を更新するときは `FORK_BASE_TAG` を書き換え、`fork_meta.base_version` を更新する migration を新規追加する（適用済み migration は編集しない）

## アバターデコレーション同期の負荷制限

`avatar_decoration_federation` のオンデマンド同期を変更するときは、次の制約を守る。

- 表示時の pack は同期を待たず即座に返し、未同期なら専用キュー `forkAvatarDecorationSync` に投入するだけにする
- キューは worker concurrency 1、global limiter 1 job/sec、pending 上限 200。上限超過時は新規投入を見送る
- ユーザー単位: 投入ガード 10分、成功/装飾なし 24時間、失敗は 1時間から最大 24時間の指数バックオフ、非 Misskey / 停止中などは 7日
- ホスト単位: 同一ホストへ最小 5秒間隔。待ち時間が 60秒を超える場合は投入せずスキップする
- 連合停止中・ホストブロック中・既知の非 Misskey ホストは投入前にスキップする
- actor 更新時同期とオンデマンド同期は同じ同期関数・状態記録を共有する
- 装飾キャッシュは Redis 共有（TTL 60秒）とし、同期後に明示的に無効化する

## やらないこと

- リポジトリ全体への format / lint --fix、ついでのリファクタ・改名・依存更新
- `locales/*.yml` の広範囲編集（fork 用の名前空間を末尾に足すか、fork 側のファイルに分離する）
- 生成物の手編集
- 本家のテストを書き換えて通すこと（書き換えたくなったら互換性を壊している）

## 本家追従手順

```sh
git fetch upstream --tags
git switch main && git merge --ff-only upstream/master
# 新しい安定版タグを土台にする
git switch fork
git tag "pre-rebase-$(date +%Y%m%d)"   # 万一のため先端にタグを打つ
git rebase --onto <新しい土台タグ> <古い土台SHA> fork
git range-diff <古い土台SHA>..pre-rebase-... <新しい土台タグ>..fork  # 意図しない差分がないか確認
# FORK.md の土台タグ・土台SHA・更新日を書き換え、ledger --write して Fork-Infra でコミット
# - packages/backend/src/fork/base-version.ts の FORK_BASE_TAG も新しい土台タグへ
# - fork_meta.base_version を新しい土台タグへ更新する migration を新規追加する
node scripts/fork/ledger.mjs --write
node scripts/fork/check.mjs
git push --force-with-lease origin fork
```

- 本家のセキュリティ修正は最優先で取り込む（公開から目標3〜7日以内）
- 2026.12.1 以降は Node.js の最低版が上がる（24.24.0 / 26.15.1）ので、デプロイ環境を先に確認する

## 更新手順

### リリース更新（コード・migration）

複数機能をまとめた1リリースごとに1回だけ行う。

1. 書き込みを止める（メンテナンスモード。DB への書き込みが止まった状態にする）
2. その状態で DB バックアップと Redis スナップショットを取得し、時刻を記録する
3. デプロイ、新しいビルドで migration、起動確認
4. 書き込みを再開

先にバックアップを取ると、停止までの投稿が復元時に消える。順番を守ること。
検証環境で更新と復元を一度リハーサルしてから本番に適用する。

### フラグ有効化・無効化

- リリース済みの同じビルドのまま、対象の `MISSKEY_FORK_*` だけを変更して再起動する
- DB バックアップ・migration は不要。負荷の低い時間帯に短時間で行う
- 問題があれば対象フラグだけ OFF に戻す。複数フラグをまとめて有効化しない
- 有効化・無効化後の構成はリリース履歴または運用記録に残す

## 切り戻し（4段階、上から順に）

1. **フラグ OFF**（同じタグのまま該当フラグだけ外す）。データ損失なし
2. **同じ土台の直前フォークタグ**（`2026.12.1-narikiri.2` → `2026.12.1-narikiri.1` など）。データ損失なし
3. **土台SHA（無改造の本家）**。フォークタグが1つしかない場合や機能を全部切りたい場合。フォーク用テーブルは残るが本家コードは無視するので、データ損失なし
4. **バックアップ復元**。最後の手段。更新後の投稿・フォローは消え、連合先には残る。使うのは土台の版をまたぐ切り戻しや DB 破損のときだけ

- 土台をまたぐ切り戻しは原則せず、可能なら同じ土台のまま前進修正する
- 各段階のフラグ設定は、リリース履歴に記録したそのリリースの設定を使う（未知のフラグで起動エラーになるため）
- **NixOS の generation 切り替えで戻してよいのは同じ土台の中だけ**。土台が違う generation を選ぶと旧コードが新しい DB で動く（フォークの起動ガードが不一致を検出して起動を止める）
- 起動ガードは `packages/backend/src/fork/base-version.ts` にあり、`fork_meta.base_version` と `FORK_BASE_TAG` を比較する。段階3（土台SHA）はガードを持たない本家コードなので、フォーク用テーブルを消さずに起動できる

## リリース履歴

| タグ | 土台 | 有効フラグ | 備考 |
|---|---|---|---|
| `2026.12.1-narikiri.9` | 2026.12.1 | なし（全フラグ既定 OFF） | 高度検索の候補抽出と未ログイン検索でノート列フィルタを併用し、PGroonga検索のフォールバックを調整 |
| `2026.12.1-narikiri.8` | 2026.12.1 | なし（全フラグ既定 OFF） | 高度検索のPGroonga検索を2経路化し、ヒットの多い語（東京・1文字等）でのタイムアウトを修正 |
| `2026.12.1-narikiri.7` | 2026.12.1 | なし（全フラグ既定 OFF） | リモートカスタム絵文字リアクションを押した直後に画面へ反映されない不具合を修正（リアクション成功イベントの絵文字解決を `reactionEmojis` でも行う。付け替え時も同様） |
| `2026.12.1-narikiri.6` | 2026.12.1 | なし（全フラグ既定 OFF） | リモートカスタム絵文字リアクションの送受信を修正（送信 Like の正規化と絵文字 tag 付与、受信ルックアップのフォールバック）。サーバー全体のリアクション統計を note JOIN なしに軽量化 |
| `2026.12.1-narikiri.5` | 2026.12.1 | なし（全フラグ既定 OFF） | 年末振り返り画像のカスタム絵文字を media proxy 経由で読み込み、canvas の CORS エラーを修正 |
| `2026.12.1-narikiri.4` | 2026.12.1 | なし（全フラグ既定 OFF） | 年末振り返り画像とリアクション統計でカスタム絵文字リアクションを画像表示。振り返り画像のタグ・ランキングのはみ出しと日本語タグの省略を調整 |
| `2026.12.1-narikiri.3` | 2026.12.1 | なし（全フラグ既定 OFF） | 翻訳プロバイダ拡張（管理UI・モデル一覧キャッシュ・使用量グラフ・結果キャッシュ）、年末振り返り、リアクション統計、引用タブ、FxTwitter埋め込み、高度検索、マルチパートアップロード、リモート装飾インポート、IP制限・メール検証、リモートアバターURL同期を追加 |
| `2026.12.1-narikiri.2` | 2026.12.1 | なし（全フラグ既定 OFF） | `avatar-decoration-federation` に表示時オンデマンド同期（専用キュー・ユーザー/ホスト単位レート制限・Redis 共有キャッシュ）を追加 |
| `2026.12.1-narikiri.1` | 2026.12.1 | なし（全フラグ既定 OFF） | 初回リリース。`avatar-decoration-federation`（experimental）と DB 土台バージョンガードを含む |

## 公開・AGPL

- インスタンスのソース URL を稼働中のタグに向ける。flake 側で当てるパッチも公開対象
- インスタンス固有の設定・デプロイファイル（flake、compose など）は `fork` ブランチに載せない（別ブランチか別リポジトリ）
- 「`fork` は履歴が書き換わる・参照はタグ」「PR は受け付けない」「本家へ問い合わせない」はこの文書と README に明記する

## 検証

```sh
node scripts/fork/check.mjs        # 台帳・コミットルール・フラグ・migration の検証
node scripts/fork/ledger.mjs --write  # FORK.md の自動生成ブロックを更新
node scripts/check-spdx.mjs        # SPDX ヘッダーの検証
node scripts/check-shipping.mjs --base 2026.12.1  # Lint / SPDX / Locale safety
```

- フォーク関連のユニットテスト: `scripts/fork/test-env.sh run pnpm --filter backend exec vitest run --config vitest.config.unit.ts src/fork`
- 連合テスト: フラグ ON / OFF の両方で `scripts/fork/fed-env.sh test` を通す（切り替えは `fed-env.sh flag on|off` の後 `down` → `up`）
- バックエンド全体のユニットテストには、Meilisearch 未起動の `SearchService.ts` と音声メタデータ周りの `FileInfoService.ts` で既知の失敗がある（フォーク起因ではない）。フォークの検証は `src/fork` のテストと連合テストで行う

## テスト環境（グローバルを汚さない）

Node・pnpm・PostgreSQL・Redis は `scripts/fork/dev-env` の flake から使い、データ・ログ・pnpm ストアは `.fork-test/` に閉じ込める。システムのサービスや既定ポート（5432 / 6379）、`.gitignore` には触れない（`.fork-test/` は `.git/info/exclude` にだけ追記される）。

```sh
scripts/fork/test-env.sh up        # PostgreSQL (54312) と Redis (56312) を .fork-test/ で起動
scripts/fork/test-env.sh status
scripts/fork/test-env.sh down      # 停止（データは残る）
scripts/fork/test-env.sh reset-db  # test-misskey を作り直す
scripts/fork/test-env.sh destroy   # 停止して .fork-test/ を削除
scripts/fork/test-env.sh run pnpm --filter backend test   # 起動して実行（lockfile は凍結、pnpm は 12.9.0 固定）
```

注意: フラグ判定は `MISSKEY_FORK_*` を厳格に扱うため、開発用の環境変数に `MISSKEY_FORK_` 接頭辞を使わない（開発シェルは `NARIKIRI_DEV_ENV`）。

- バックエンドを再ビルドしたら `scripts/fork/fed-env.sh down` のあと `up` で反映する（migration も適用される）。misskey コンテナだけを再起動すると IP が変わって nginx が 502 になるため、`up` で nginx も作り直す
- フロント・i18n・embed・SW のビルドはメモリを大量に使うので並列化せず順次実行する:

```sh
nix develop ./scripts/fork/dev-env -c bash -c '
node scripts/build-pre.mjs &&
pnpm --filter i18n build &&
pnpm --filter frontend build &&
pnpm --filter frontend-embed build &&
pnpm --filter sw build
'
```

- `pnpm install` 後に `sass-embedded` が NixOS の glibc を見つけられず失敗する場合は、Dart バイナリの interpreter を現在の環境の glibc に合わせて patchelf する（環境依存の作業なのでリポジトリには含めない）

## 連合の再現（2インスタンス）

本家の `packages/backend/test-federation`（`a.test` / `b.test` の2インスタンス、自前 CA、nginx）を rootless podman で動かす。ブラウザからも連合時と同じ正準 URL（`https://a.test` / `https://b.test`）でアクセスする。

### ホスト側の前提（OS 設定・1回だけ）

- `/etc/hosts`（NixOS なら `networking.extraHosts`）で `a.test` / `b.test` を `127.0.0.1` に向ける
- root 権限で `127.0.0.1:443` の SNI パススループロキシを動かし、TLS はコンテナ nginx に終端させる
  - `a.test` → `127.0.0.2:18443`、`b.test` → `127.0.0.3:18443`
  - NixOS なら `services.nginx.streamConfig` の `ssl_preread on` で 3行。低ポート許可の sysctl は不要
  - TLS 証明書は `a.test` / `b.test` 用のままで、ホスト側プロキシは暗号化を素通しする
- ブラウザで `certificates/rootCA.crt` を信頼させる（任意で OS の CA ストアにも追加）

### 手順

```sh
# バックエンド（と必要ならフロント）をビルド
scripts/fork/test-env.sh run pnpm --filter backend... build
scripts/fork/test-env.sh run pnpm --filter frontend... build   # ブラウザで UI も見る場合（frontend-embed も必要）

scripts/fork/fed-env.sh up      # 証明書・設定・compose override を生成し、podman と 2 インスタンスを起動
scripts/fork/fed-env.sh status
scripts/fork/fed-env.sh logs misskey.a.test
scripts/fork/fed-env.sh down
scripts/fork/fed-env.sh destroy # 生成物も削除
```

- フラグを有効にする場合は `scripts/fork/fed-env.sh flag on` のあと `up`（`.config/docker.env` の `MISSKEY_FORK_*` を切り替える）。`up` は misskey 再作成後に nginx も再起動して上流の名前解決を更新する
- 連合テスト: `scripts/fork/fed-env.sh test`（`docker compose run --rm --no-deps tester` 相当）。`NODE_EXTRA_CA_CERTS` は tester に設定済み
- アクセス先: `https://a.test` / `https://b.test`。テストが作る管理ユーザーは `admin` / `admin`
- `scripts/fork/dev-env` の flake が Node・pnpm・PostgreSQL・Redis・OpenSSL・podman・docker-compose を供給する。コンテナ状態は `.fork-test/fed/` に置く

`.config/*.test.*`・`certificates/`・`volumes/`・`docker.env` は test-federation の `.gitignore` で無視される。コンテナイメージは rootless podman のユーザー領域に残る。

AI に作業させる場合は `docs/fork/ai-rules.md` を先に読ませる。
