# AI 向けルール（misskey-narikiri）

作業前に `FORK.md` を読むこと。ここは守るべきことだけを短くまとめる。

## 変更してよい場所

- `packages/backend/src/fork/**`、`packages/frontend/src/fork/**`、`packages/frontend-shared/src/fork/**` — 自由
- 機能許可リスト（`Fork-Feature` のみ）: `packages/backend/src/server/api/endpoint-list.ts`、`packages/backend/src/postgres.ts`、`packages/backend/src/server/api/endpoints/meta.ts`、`packages/backend/src/core/activitypub/models/ApPersonService.ts`、`packages/backend/src/core/entities/UserEntityService.ts`、`packages/backend/src/queue/const.ts`、`packages/backend/src/core/QueueModule.ts`、`packages/backend/src/queue/QueueProcessorModule.ts`、`packages/backend/src/queue/QueueProcessorService.ts`、`packages/backend/migration/`（新規追加のみ）
- 台帳（機能コミットでも可）: `FORK.md`、`docs/fork/features.json`
- 基盤（`Fork-Infra` のみ）: `docs/fork/**`（features.json 以外）、`scripts/fork/**`、`.github/workflows/fork*`、`README.md`
- 基盤許可リスト（`Fork-Infra` のみ）: `packages/backend/src/postgres.ts`（起動ガードのフック）、`packages/backend/migration/`（新規追加のみ、フォーク基盤用）
- version（`Fork-Release` のみ）: `package.json` と `packages/misskey-js/package.json` の `version` だけ。値は `<土台タグ>-narikiri.<連番>`（例: `2026.12.1-narikiri.1`）
- それ以外の本家ファイル、`packages/misskey-js/src/autogen/**`、`packages/misskey-js/etc/**` は**触らない**

## コミット

- 履歴は線形。マージコミット禁止
- 1コミットに trailer は1種類だけ: `Fork-Feature: <id>` / `Fork-Infra: <要約>` / `Fork-Release: <タグ>`
- 機能 ID は小文字英数字と `-`。`docs/fork/features.json` に同じ ID の項目が必要（必須キー: `id` `title` `flags` `scope` `status` `federation` `removal`）
- 機能を実装したら `node scripts/fork/ledger.mjs --write` を実行し、`FORK.md` の更新も同じ `Fork-Feature: <id>` でコミットする
- コミット後に `node scripts/fork/check.mjs` が通ること

## フラグ

- 定義は `packages/backend/src/fork/flags.ts` のみ。1行形式 `name: { env: 'MISSKEY_FORK_NAME', description: '説明' },`（name は小文字英数字と `_`）
- 既定値は常に OFF。ON は環境変数のみ。未知の `MISSKEY_FORK_*` は起動エラー
- 全 OFF で本家と挙動・レスポンスが同一になること。OFF の独自エンドポイントは登録しない
- `meta` への追加は任意フィールドのみ。全 OFF なら出さない
- 分岐は機能の入り口だけに置く

## DB

- migration はフォーク用テーブルの作成・変更と、フォーク用テーブル内の管理行の更新のみ。本家テーブルは変更しない
- 既存テーブルへの FK は `ON DELETE CASCADE` か `SET NULL`
- ファイル名は `packages/backend/migration/<13桁タイムスタンプ>-<英数>.js`、タイムスタンプは土台の最新より新しく
- 適用済み migration の変更・削除・改名は禁止
- フォーク用テーブルのカラム追加は nullable か default 付き
- 土台バージョンは `fork_meta`（`key = 'base_version'`）に記録し、起動時に `FORK_BASE_TAG` と比較するガードがある（`NODE_ENV=test` を除く）。土台更新時は `packages/backend/src/fork/base-version.ts` の `FORK_BASE_TAG` と `fork_meta` 更新 migration を揃える

## 連合

- ローカル専用データをノートの ActivityPub 表現に出さない
- 既存エンドポイントのスキーマ変更、既存 AP タイプの意味変更は禁止
- nodeinfo の software name は変えない
- ローカル向け機能は「新規テーブル + 新規エンドポイント + 新規 UI」で完結させる

## 操作

- push、公開履歴の書き換え、タグの付け替えはユーザーの明示指示があるときだけ行う
- commit identity は `kokoi <328708804+kokoisan@users.noreply.github.com>`（このリポジトリのローカル設定）。グローバル git config は変更しない
- `pre-rebase-*` など履歴保存用のタグは削除しない
- バックエンド再ビルド後は `scripts/fork/fed-env.sh down` → `up`。misskey 単体の再起動はコンテナ IP 変更で nginx が 502 になる
- frontend / i18n / frontend-embed / sw のビルドは並列化せず順次実行する（並列化すると OOM になる）
- フォークの単体テストは `scripts/fork/test-env.sh run pnpm --filter backend exec vitest run --config vitest.config.unit.ts src/fork`、連合テストはフラグ ON / OFF 両方で `scripts/fork/fed-env.sh test`

## 禁止

- リポジトリ全体の format / lint --fix、ついでのリファクタ・改名・依存更新
- `locales/*.yml` の広範囲編集
- 生成物の手編集
- 本家のテストを書き換えて通すこと

## テスト

- 隔離環境: `scripts/fork/test-env.sh run <cmd...>`（PostgreSQL/Redis を `.fork-test/` に起動。グローバル環境や既定ポートに触れない）
- 全 OFF・全 ON・本番と同じフラグ構成で通す
- 全 ON でも送信 ActivityPub（未ログイン API・ストリーミング・RSS・エクスポートを含む）にフォーク独自データが含まれないこと
- フォークの migration を当てた DB で土台SHAの本家コードが起動し、投稿とユーザー削除が成功すること
