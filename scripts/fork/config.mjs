/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/**
 * フォークのパス区分。このファイルの変更は Fork-Infra コミットで行う。
 * 区分の意味は FORK.md の「パスの区分」を参照。
 */

/** フォーク領域: 自由に変更できる */
export const FORK_AREA_PREFIXES = [
	'packages/backend/src/fork/',
	'packages/frontend/src/fork/',
	'packages/frontend/test/unit/fork/',
	'packages/frontend-shared/src/fork/',
];

/** 台帳: 機能コミットも変更できる管理ファイル */
export const LEDGER_FILES = new Set([
	'FORK.md',
	'docs/fork/features.json',
]);

/** 基盤: Fork-Infra コミットだけが変更できる */
export const INFRA_PREFIXES = [
	'docs/fork/',
	'scripts/fork/',
	'.github/workflows/fork',
];

export const INFRA_FILES = new Set([
	'README.md',
]);

/** 機能許可リスト: 本家ファイルのうち機能コミットが変更できるもの */
export const FEATURE_UPSTREAM_FILES = new Set([
	// 本家への登録フック
	'packages/backend/src/server/api/endpoint-list.ts',
	'packages/backend/src/postgres.ts',
	'packages/backend/src/server/api/endpoints/meta.ts',
	// リモートユーザー更新時のフック（avatar-decoration-federation で追加）
	'packages/backend/src/core/activitypub/models/ApPersonService.ts',
	// ユーザーをパックするときのフック（avatar-decoration-federation で追加）
	'packages/backend/src/core/entities/UserEntityService.ts',
	// 専用非同期キュー（avatar-decoration-federation で追加）
	'packages/backend/src/queue/const.ts',
	'packages/backend/src/core/QueueModule.ts',
	'packages/backend/src/queue/QueueProcessorModule.ts',
	'packages/backend/src/queue/QueueProcessorService.ts',
	// リモートファイルのリンク化時にユーザーのメディア URL を同期（remote-avatar-url-sync で追加）
	'packages/backend/src/core/DriveService.ts',
	// リモートファイル整理で現在のアバター・バナーを除外（remote-avatar-url-sync で追加）
	'packages/backend/src/queue/processors/CleanRemoteFilesProcessorService.ts',
	// 翻訳プロバイダをフォーク側実装へ振り分けるフック（translation-providers で追加）
	'packages/backend/src/server/api/endpoints/notes/translate.ts',
	// 翻訳エラーをノートメニューで表示するフック（translation-providers で追加）
	'packages/frontend/src/utility/get-note-menu.ts',
	// ノートに付いているリモートカスタム絵文字リアクションの再送を許可（remote-emoji-reaction で追加）
	'packages/backend/src/core/ReactionService.ts',
	// 送信する Like にリモートカスタム絵文字の tag を付ける（remote-emoji-reaction で追加）
	'packages/backend/src/core/activitypub/ApRendererService.ts',
	// FxTwitter の動画を中継するメディアプロキシ（fxtwitter-embed で追加）
	'packages/backend/src/server/FileServerService.ts',
	// 高度なノート検索のフィルタ・検索構文を追加（advanced-note-search で追加）
	'packages/backend/src/core/SearchService.ts',
	// 新規登録時の IP 制限フック（signup-ip-restriction で追加）
	'packages/backend/src/server/api/SignupApiService.ts',
	// 強化されたメール検証フック（enhanced-email-validation で追加）
	'packages/backend/src/core/email/EmailService.ts',
	// フォークのフラグを meta で通知し、フラグ OFF の独自エンドポイントを登録しない基盤
	'packages/backend/src/core/entities/MetaEntityService.ts',
	'packages/backend/src/models/json-schema/meta.ts',
	'packages/backend/src/server/api/endpoint-registry.ts',
	'packages/backend/lib/endpoint-registry.ts',
	// フロントエンドのフォーク用フック
	'packages/frontend/src/router.definition.ts',
	'packages/frontend/src/pages/timeline.vue',
	'packages/frontend/src/pages/settings/index.vue',
	// 翻訳プロバイダの管理 UI を既存の外部サービス設定へ追加（translation-providers で追加）
	'packages/frontend/src/pages/admin/external-services.vue',
	// 管理ダッシュボードに翻訳の使用量グラフを追加（translation-providers で追加）
	'packages/frontend/src/pages/admin/overview.vue',
	// 翻訳元言語の表示フォールバック（translation-providers で追加）
	'packages/frontend/src/components/MkNote.vue',
	// ノート詳細に引用タブを追加（quote-tab で追加）
	'packages/frontend/src/components/MkNoteDetailed.vue',
	// リモートのカスタム絵文字リアクションをクリックして押し返せるようにする（remote-emoji-reaction で追加）
	'packages/frontend/src/components/MkReactionsViewer.reaction.vue',
	// URL プレビューの X 埋め込みを FxTwitter に切り替える（fxtwitter-embed で追加）
	'packages/frontend/src/components/MkUrlPreview.vue',
	// 高度なノート検索と検索 URL 共有（advanced-note-search で追加）
	'packages/frontend/src/pages/search.vue',
	'packages/frontend/src/pages/search.note.vue',
	// 大容量ファイルのマルチパートアップロードを既存アップロード処理から呼ぶ（multipart-upload で追加）
	'packages/frontend/src/utility/drive.ts',
	// アバターデコレーションページにリモート装飾のインポート一覧を追加（avatar-decoration-import で追加）
	'packages/frontend/src/pages/avatar-decorations.vue',
	// 管理画面セキュリティに IP 制限・メール検証設定を追加
	'packages/frontend/src/pages/admin/security.vue',
]);

/** 基盤許可リスト: 本家ファイルのうち Fork-Infra が変更できる起動フック */
export const INFRA_UPSTREAM_FILES = new Set([
	// 起動時の DB 土台バージョンガード（packages/backend/src/fork/base-version.ts）を呼ぶ
	'packages/backend/src/postgres.ts',
	// フォークのフラグを meta へ追加し、フラグ OFF の独自エンドポイントを登録しない
	'packages/backend/src/core/entities/MetaEntityService.ts',
	'packages/backend/src/models/json-schema/meta.ts',
	'packages/backend/src/server/api/endpoint-registry.ts',
	'packages/backend/lib/endpoint-registry.ts',
]);

/** migration は新規追加のみ */
export const MIGRATION_PREFIX = 'packages/backend/migration/';

/** 生成物: どのコミットでも変更禁止（全 OFF で本家と同一に保つ） */
export const GENERATED_PREFIXES = [
	'packages/misskey-js/src/autogen/',
	'packages/misskey-js/etc/',
];
