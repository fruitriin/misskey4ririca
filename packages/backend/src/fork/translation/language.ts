/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

const LATIN_STOPWORDS: Record<string, string[]> = {
	en: ['the', 'and', 'you', 'are', 'is', 'to', 'of', 'in', 'for', 'this', 'that', 'with', 'on', 'it', 'be', 'have', 'not', 'hello', 'hi', 'thanks', 'please'],
	es: ['el', 'la', 'los', 'las', 'que', 'y', 'en', 'por', 'para', 'un', 'una', 'es', 'de', 'del', 'con', 'no', 'hola', 'gracias'],
	fr: ['le', 'la', 'les', 'des', 'que', 'et', 'est', 'un', 'une', 'pour', 'dans', 'de', 'du', 'avec', 'pas', 'bonjour', 'merci'],
	de: ['der', 'die', 'das', 'und', 'ist', 'nicht', 'ein', 'eine', 'mit', 'für', 'von', 'zu', 'den', 'dem', 'hallo', 'danke'],
	pt: ['o', 'a', 'os', 'as', 'que', 'e', 'em', 'para', 'um', 'uma', 'é', 'de', 'do', 'da', 'com', 'não', 'olá', 'obrigado'],
	it: ['il', 'lo', 'la', 'gli', 'le', 'che', 'e', 'per', 'un', 'una', 'è', 'di', 'del', 'con', 'non', 'ciao', 'grazie'],
};

const LATIN_WORD_SETS = Object.fromEntries(
	Object.entries(LATIN_STOPWORDS).map(([lang, words]) => [lang, new Set(words)]),
) as Record<string, Set<string>>;

/** プロバイダが言語コードを返さない場合の簡易フォールバック検出。 */
export function detectForkSourceLanguage(text: string): string | null {
	const sample = text.slice(0, 4000);
	if (/[\u3040-\u30ff]/u.test(sample)) return 'ja';
	if (/[\uac00-\ud7af]/u.test(sample)) return 'ko';
	if (/[\u4e00-\u9fff]/u.test(sample)) return 'zh';
	if (/[\u0400-\u04ff]/u.test(sample)) {
		if (/[іїєґ]/iu.test(sample)) return 'uk';
		if (/ў/iu.test(sample)) return 'be';
		return 'ru';
	}
	if (/[\u0600-\u06ff]/u.test(sample)) return 'ar';
	if (/[\u0590-\u05ff]/u.test(sample)) return 'he';
	if (/[\u0e00-\u0e7f]/u.test(sample)) return 'th';
	if (/[\u0900-\u097f]/u.test(sample)) return 'hi';
	if (/[\u0370-\u03ff]/u.test(sample)) return 'el';

	const tokens = sample.toLowerCase().match(/[a-zà-öø-ÿœ]+/g);
	if (tokens == null || tokens.length === 0) return null;

	let bestLang: string | null = null;
	let bestScore = 0;
	let tied = false;
	for (const [lang, wordSet] of Object.entries(LATIN_WORD_SETS)) {
		const score = tokens.reduce((count, token) => count + (wordSet.has(token) ? 1 : 0), 0);
		if (score > bestScore) {
			bestLang = lang;
			bestScore = score;
			tied = false;
		} else if (score > 0 && score === bestScore) {
			tied = true;
		}
	}
	if (bestLang != null && bestScore > 0 && !tied) return bestLang;
	return null;
}

export function resolveForkSourceLanguage(providerValue: unknown, text: string): string {
	const value = typeof providerValue === 'string' ? providerValue.trim() : '';
	if (value !== '' && !['auto', 'unknown', 'und'].includes(value.toLowerCase())) return value;
	return detectForkSourceLanguage(text) ?? 'auto';
}
