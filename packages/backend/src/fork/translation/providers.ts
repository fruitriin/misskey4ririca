/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { URLSearchParams } from 'node:url';
import type { DataSource } from 'typeorm';
import type { HttpRequestService } from '@/core/HttpRequestService.js';
import type { MiMeta } from '@/models/Meta.js';
import {
	DEFAULT_GEMINI_MODEL,
	DEFAULT_PLAMO_MODEL,
	getActiveTranslationProvider,
	isTranslationProviderConfigured,
	loadTranslationConfig,
	type TranslationProvider,
} from './config.js';
import type { MiForkTranslationConfig } from './entity.js';
import { classifyForkTranslationProviderError } from './errors.js';
import { resolveForkSourceLanguage } from './language.js';

export type ForkTranslationResult = {
	sourceLang: string;
	text: string;
};

export type ForkTranslationRequest = {
	db: DataSource;
	httpRequestService: HttpRequestService;
	meta: Pick<MiMeta, 'deeplAuthKey' | 'deeplIsPro'>;
	text: string;
	targetLang: string;
};

function baseLang(targetLang: string): string {
	return targetLang.trim().toLowerCase().split(/[-_]/)[0] ?? '';
}

function isTraditionalChinese(targetLang: string): boolean {
	return /^zh[-_](?:hant|tw|hk|mo)(?:$|[-_])/i.test(targetLang);
}

export function mapDeepLTargetLang(targetLang: string): string {
	if (/^zh-(hant|tw|hk|mo)\b/i.test(targetLang)) return 'ZH-HANT';
	if (targetLang.includes('-')) return targetLang.split('-')[0];
	return targetLang;
}

export function mapAzureTargetLang(targetLang: string): string {
	if (/^zh\b/i.test(targetLang)) return isTraditionalChinese(targetLang) ? 'zh-Hant' : 'zh-Hans';
	return baseLang(targetLang);
}

export function mapPlaMoTargetLang(targetLang: string): string {
	const lower = targetLang.trim().toLowerCase();
	if (lower === 'ja-easy') return lower;
	if (/^zh\b/.test(lower)) return isTraditionalChinese(lower) ? 'zh-hant' : 'zh-hans';
	return baseLang(lower);
}

export function mapGeminiTargetLang(targetLang: string): string {
	if (/^zh\b/i.test(targetLang)) return isTraditionalChinese(targetLang) ? 'zh-TW' : 'zh-CN';
	return baseLang(targetLang);
}

function parseJsonObject(raw: string): Record<string, unknown> | null {
	try {
		const parsed = JSON.parse(raw);
		return parsed != null && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Record<string, unknown> : null;
	} catch {
		return null;
	}
}

async function translateWithDeepL(
	http: HttpRequestService,
	meta: Pick<MiMeta, 'deeplAuthKey' | 'deeplIsPro'>,
	text: string,
	targetLang: string,
): Promise<ForkTranslationResult> {
	if (meta.deeplAuthKey == null || meta.deeplAuthKey.trim() === '') throw new Error('DeepL is not configured');

	const params = new URLSearchParams();
	params.append('text', text);
	params.append('target_lang', mapDeepLTargetLang(targetLang));

	const endpoint = meta.deeplIsPro ? 'https://api.deepl.com/v2/translate' : 'https://api-free.deepl.com/v2/translate';
	const res = await http.send(endpoint, {
		method: 'POST',
		headers: {
			'Authorization': `DeepL-Auth-Key ${meta.deeplAuthKey}`,
			'Content-Type': 'application/x-www-form-urlencoded',
			Accept: 'application/json, */*',
		},
		body: params.toString(),
		timeout: 15000,
	});
	const json = await res.json() as {
		translations?: {
			detected_source_language?: string;
			text?: string;
		}[];
	};
	const first = json.translations?.[0];
	if (first == null || typeof first.text !== 'string') throw new Error('DeepL returned an invalid response');
	return {
		sourceLang: resolveForkSourceLanguage(first.detected_source_language, text),
		text: first.text,
	};
}

async function translateWithAzure(
	http: HttpRequestService,
	config: MiForkTranslationConfig,
	text: string,
	targetLang: string,
): Promise<ForkTranslationResult> {
	if (config.azureApiKey == null || config.azureApiKey.trim() === '') throw new Error('Azure Translator is not configured');
	const target = mapAzureTargetLang(targetLang);
	const url = `https://api.cognitive.microsofttranslator.com/translate?api-version=3.0&to=${encodeURIComponent(target)}`;
	const headers: Record<string, string> = {
		'Ocp-Apim-Subscription-Key': config.azureApiKey,
		'Content-Type': 'application/json',
		Accept: 'application/json',
	};
	if (config.azureRegion != null && config.azureRegion.trim() !== '') {
		headers['Ocp-Apim-Subscription-Region'] = config.azureRegion.trim();
	}
	const res = await http.send(url, {
		method: 'POST',
		headers,
		body: JSON.stringify([{ Text: text }]),
		timeout: 15000,
	});
	const json = await res.json() as {
		detectedLanguage?: { language?: string };
		translations?: { text?: string; to?: string }[];
	}[];
	const first = Array.isArray(json) ? json[0] : null;
	const translated = first?.translations?.[0]?.text;
	if (typeof translated !== 'string') throw new Error('Azure Translator returned an invalid response');
	return {
		sourceLang: resolveForkSourceLanguage(first?.detectedLanguage?.language, text),
		text: translated,
	};
}

async function translateWithPLaMo(
	http: HttpRequestService,
	config: MiForkTranslationConfig,
	text: string,
	targetLang: string,
): Promise<ForkTranslationResult> {
	if (config.plamoApiKey == null || config.plamoApiKey.trim() === '') throw new Error('PLaMo is not configured');
	const model = config.plamoModel?.trim() || DEFAULT_PLAMO_MODEL;
	const res = await http.send('https://api.platform.preferredai.jp/v1/chat/completions', {
		method: 'POST',
		headers: {
			'Authorization': `Bearer ${config.plamoApiKey.trim()}`,
			'Content-Type': 'application/json',
			Accept: 'application/json',
		},
		body: JSON.stringify({
			model,
			messages: [{ role: 'user', content: text }],
			chat_template_kwargs: { target_lang: mapPlaMoTargetLang(targetLang) },
			temperature: 0,
		}),
		timeout: 30000,
		size: 2 * 1024 * 1024,
	});
	const json = await res.json() as {
		choices?: {
			message?: {
				content?: unknown;
			};
		}[];
	};
	const content = json.choices?.[0]?.message?.content;
	if (typeof content !== 'string') throw new Error('PLaMo returned an invalid response');
	return {
		sourceLang: resolveForkSourceLanguage('auto', text),
		text: content.trim(),
	};
}

async function translateWithGemini(
	http: HttpRequestService,
	config: MiForkTranslationConfig,
	text: string,
	targetLang: string,
): Promise<ForkTranslationResult> {
	if (config.geminiApiKey == null || config.geminiApiKey.trim() === '') throw new Error('Gemini is not configured');
	const model = config.geminiModel?.trim() || DEFAULT_GEMINI_MODEL;
	const lang = mapGeminiTargetLang(targetLang);
	let langName = lang;
	try {
		langName = new Intl.DisplayNames(['en'], { type: 'language' }).of(lang) ?? lang;
	} catch {
		// 言語名が引けなくてもコードをそのままプロンプトに使う
	}

	const res = await http.send(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
		method: 'POST',
		headers: {
			'x-goog-api-key': config.geminiApiKey.trim(),
			'Content-Type': 'application/json',
			Accept: 'application/json',
		},
		body: JSON.stringify({
			systemInstruction: {
				parts: [{
					text: `You are a translation engine. Translate the user text into ${langName} (${lang}). Preserve line breaks, URLs, mentions, hashtags, custom emoji shortcodes, and MFM syntax. Do not add explanations. Return JSON with the detected source language code in sourceLang and the translated text in translation.`,
				}],
			},
			contents: [{ role: 'user', parts: [{ text }] }],
			generationConfig: {
				temperature: 0.1,
				responseMimeType: 'application/json',
				responseSchema: {
					type: 'OBJECT',
					properties: {
						sourceLang: { type: 'STRING' },
						translation: { type: 'STRING' },
					},
					required: ['sourceLang', 'translation'],
				},
			},
		}),
		timeout: 30000,
		size: 2 * 1024 * 1024,
	});
	const json = await res.json() as {
		candidates?: {
			content?: {
				parts?: { text?: string }[];
			};
		}[];
	};
	const raw = json.candidates?.[0]?.content?.parts?.map(part => part.text ?? '').join('') ?? '';
	if (raw.trim() === '') throw new Error('Gemini returned an invalid response');
	const parsed = parseJsonObject(raw);
	if (parsed != null && typeof parsed.translation === 'string') {
		return {
			sourceLang: resolveForkSourceLanguage(parsed.sourceLang, text),
			text: parsed.translation,
		};
	}
	return { sourceLang: resolveForkSourceLanguage('auto', text), text: raw.trim() };
}

export async function translateTextWithProvider(
	provider: TranslationProvider,
	request: Omit<ForkTranslationRequest, 'db' | 'targetLang'> & {
		config: MiForkTranslationConfig | null;
		targetLang: string;
	},
): Promise<ForkTranslationResult> {
	try {
		if (provider === 'deepl') return await translateWithDeepL(request.httpRequestService, request.meta, request.text, request.targetLang);
		if (request.config == null) throw new Error('Translation provider is not configured');
		if (provider === 'azure') return await translateWithAzure(request.httpRequestService, request.config, request.text, request.targetLang);
		if (provider === 'plamo') return await translateWithPLaMo(request.httpRequestService, request.config, request.text, request.targetLang);
		return await translateWithGemini(request.httpRequestService, request.config, request.text, request.targetLang);
	} catch (err) {
		throw classifyForkTranslationProviderError(err);
	}
}

export async function translateNoteTextWithForkProvider(request: ForkTranslationRequest): Promise<ForkTranslationResult | null> {
	const config = await loadTranslationConfig(request.db);
	const provider = getActiveTranslationProvider(config);
	if (!isTranslationProviderConfigured(provider, config, request.meta)) return null;
	return await translateTextWithProvider(provider, {
		httpRequestService: request.httpRequestService,
		meta: request.meta,
		text: request.text,
		targetLang: request.targetLang,
		config,
	});
}
