/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/**
 * フォーク独自機能のフラグ定義。
 *
 * ルール:
 * - コード上の既定値は常に OFF。ON にするのは環境変数のみ
 * - フラグの追加・削除はこのファイルだけを変更する
 * - 追加するときは下の 1 行形式に合わせる（台帳検証スクリプトがこの形式を読む）
 *     <name>: { env: 'MISSKEY_FORK_<NAME>', description: '説明' },
 *   - name は小文字英数字と _ のみ（例: foo、sample2、avatar_decoration_federation）
 *   - env は `MISSKEY_FORK_` + name の大文字
 * - 増減したら `node scripts/fork/ledger.mjs --write` で FORK.md を更新する
 * - 未知の MISSKEY_FORK_* 環境変数は起動エラーにする（打ち間違い検知）
 */
export interface ForkFlagDefinition {
	readonly env: `MISSKEY_FORK_${string}`;
	readonly description: string;
}

export const FORK_FLAG_DEFINITIONS = {
	// ここにフラグを追加する（例）
	// sample: { env: 'MISSKEY_FORK_SAMPLE', description: 'サンプル機能' },
	avatar_decoration_federation: { env: 'MISSKEY_FORK_AVATAR_DECORATION_FEDERATION', description: 'リモートユーザーのアバターデコレーションを API ポーリングで取得する' },
	remote_avatar_url_sync: { env: 'MISSKEY_FORK_REMOTE_AVATAR_URL_SYNC', description: 'リモートファイル整理時にアバター・バナーの URL を同期する' },
	annual_recap: { env: 'MISSKEY_FORK_ANNUAL_RECAP', description: '年末振り返りの集計・画像生成・共有を有効にする' },
	translation_providers: { env: 'MISSKEY_FORK_TRANSLATION_PROVIDERS', description: 'DeepL 以外の翻訳プロバイダ（Azure・PLaMo・Gemini）を管理画面で設定できるようにする' },
	quote_tab: { env: 'MISSKEY_FORK_QUOTE_TAB', description: 'ノート詳細で引用リノートを独立した引用タブに表示する' },
	remote_custom_emoji_reaction: { env: 'MISSKEY_FORK_REMOTE_CUSTOM_EMOJI_REACTION', description: 'ノートに付いているリモートカスタム絵文字リアクションを同じ絵文字で押し返せるようにする' },
	fxtwitter_embed: { env: 'MISSKEY_FORK_FXTWITTER_EMBED', description: 'X（Twitter）の URL プレビューを FxTwitter 経由のブラウザ埋め込みに置き換える' },
	reaction_stats: { env: 'MISSKEY_FORK_REACTION_STATS', description: '自分のリアクションとサーバー全体のリアクション統計を表示する' },
	advanced_note_search: { env: 'MISSKEY_FORK_ADVANCED_NOTE_SEARCH', description: '公開範囲・添付・CW・日時などを組み合わせた高度なノート検索と検索 URL 共有を有効にする' },
	multipart_upload: { env: 'MISSKEY_FORK_MULTIPART_UPLOAD', description: '95MB を超えるファイルのマルチパートアップロードを有効にする' },
	avatar_decoration_import: { env: 'MISSKEY_FORK_AVATAR_DECORATION_IMPORT', description: '連合先から流れてきたアバターデコレーションを管理者が一覧からインポートできるようにする' },
	signup_ip_restriction: { env: 'MISSKEY_FORK_SIGNUP_IP_RESTRICTION', description: '新規登録時に IP インテリジェンスによる国・VPN・Tor 等の制限を行う' },
	enhanced_email_validation: { env: 'MISSKEY_FORK_ENHANCED_EMAIL_VALIDATION', description: 'DNS/MX/SPF/DMARC/使い捨てドメインによる強化メール検証を行う' },
} as const satisfies Record<string, ForkFlagDefinition>;

export type ForkFlagName = keyof typeof FORK_FLAG_DEFINITIONS;
export type ForkFlags = Readonly<Record<ForkFlagName, boolean>>;

const TRUE_VALUES = new Set(['1', 'true', 'on', 'yes']);
const FALSE_VALUES = new Set(['0', 'false', 'off', 'no']);

/**
 * 環境変数からフラグを読み込む。
 * 定義にない MISSKEY_FORK_* や解釈できない値は例外にする。
 */
export function loadForkFlags(env: Readonly<Record<string, string | undefined>> = process.env): ForkFlags {
	const definitions: Record<string, ForkFlagDefinition> = FORK_FLAG_DEFINITIONS;
	const namesByEnv = new Map<string, string>();
	for (const [name, def] of Object.entries(definitions)) {
		namesByEnv.set(def.env, name);
	}

	const unknown = Object.keys(env)
		.filter(key => key.startsWith('MISSKEY_FORK_') && !namesByEnv.has(key))
		.sort();
	if (unknown.length > 0) {
		throw new Error(`Unknown fork flag environment variable(s): ${unknown.join(', ')}`);
	}

	const flags: Record<string, boolean> = {};
	for (const [name, def] of Object.entries(definitions)) {
		const raw = env[def.env];
		if (raw === undefined || raw.trim() === '') {
			flags[name] = false;
			continue;
		}
		const value = raw.trim().toLowerCase();
		if (TRUE_VALUES.has(value)) {
			flags[name] = true;
		} else if (FALSE_VALUES.has(value)) {
			flags[name] = false;
		} else {
			throw new Error(`Invalid value for ${def.env}: ${JSON.stringify(raw)} (expected true/false, 1/0, on/off or yes/no)`);
		}
	}
	return Object.freeze(flags) as ForkFlags;
}

/** 起動時に一度だけ評価する。 */
export const forkFlags: ForkFlags = loadForkFlags();
