/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/**
 * メールアドレスのローカル部 (最後の @ より前) が禁止リストに含まれるかを判定する。
 * 比較は大文字小文字を区別せず、完全一致のみ。
 */
export function isBannedEmailLocalPart(emailAddress: string, bannedLocalParts: readonly string[] | undefined): boolean {
	if (bannedLocalParts == null || bannedLocalParts.length === 0) return false;

	const at = emailAddress.lastIndexOf('@');
	if (at <= 0) return false;

	const localPart = emailAddress.slice(0, at).toLowerCase();

	return bannedLocalParts.some(banned => {
		const normalized = banned.trim().toLowerCase();
		return normalized !== '' && normalized === localPart;
	});
}

/**
 * .config/banned-email-local-parts.yml を読み込んだ値を検証する。
 * 文字列の配列以外は空扱いにし、配列中の文字列以外の要素は捨てる。
 */
export function parseBannedEmailLocalParts(raw: unknown): string[] {
	if (!Array.isArray(raw)) return [];
	return raw.filter((x): x is string => typeof x === 'string');
}
