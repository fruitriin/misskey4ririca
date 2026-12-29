/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { DataSource } from 'typeorm';
import type { MiMeta } from '@/models/Meta.js';
import { forkFlags, type ForkFlags } from '@/fork/flags.js';
import { MiForkTranslationConfig } from './entity.js';

export const TRANSLATION_CONFIG_ID = 'default';
export const TRANSLATION_PROVIDERS = ['deepl', 'azure', 'plamo', 'gemini'] as const;
export type TranslationProvider = typeof TRANSLATION_PROVIDERS[number];

export const DEFAULT_PLAMO_MODEL = 'plamo-3.0-translate';
export const PLAMO_MODELS = [DEFAULT_PLAMO_MODEL, 'plamo-3.0-translate-trial'] as const;
export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

export type TranslationConfigSnapshot = {
	activeProvider: TranslationProvider;
	azureApiKey: string;
	azureRegion: string;
	plamoApiKey: string;
	plamoModel: string;
	geminiApiKey: string;
	geminiModel: string;
};

export type TranslationConfigUpdate = {
	activeProvider?: TranslationProvider | null;
	azureApiKey?: string | null;
	azureRegion?: string | null;
	plamoApiKey?: string | null;
	plamoModel?: string | null;
	geminiApiKey?: string | null;
	geminiModel?: string | null;
};

export function isForkTranslationProvidersEnabled(flags: Pick<ForkFlags, 'translation_providers'> = forkFlags): boolean {
	return flags.translation_providers;
}

export function normalizeNullableColumn(value: string | null | undefined): string | null {
	if (value == null) return null;
	const trimmed = value.trim();
	return trimmed === '' ? null : trimmed;
}

export function isTranslationProvider(value: unknown): value is TranslationProvider {
	return typeof value === 'string' && (TRANSLATION_PROVIDERS as readonly string[]).includes(value);
}

export function getActiveTranslationProvider(config: Pick<MiForkTranslationConfig, 'activeProvider'> | null): TranslationProvider {
	return config != null && isTranslationProvider(config.activeProvider) ? config.activeProvider : 'deepl';
}

export async function loadTranslationConfig(db: DataSource): Promise<MiForkTranslationConfig | null> {
	return await db.getRepository(MiForkTranslationConfig).findOneBy({ id: TRANSLATION_CONFIG_ID });
}

export function packTranslationConfig(config: MiForkTranslationConfig | null): TranslationConfigSnapshot {
	return {
		activeProvider: getActiveTranslationProvider(config),
		azureApiKey: config?.azureApiKey ?? '',
		azureRegion: config?.azureRegion ?? '',
		plamoApiKey: config?.plamoApiKey ?? '',
		plamoModel: config?.plamoModel ?? DEFAULT_PLAMO_MODEL,
		geminiApiKey: config?.geminiApiKey ?? '',
		geminiModel: config?.geminiModel ?? DEFAULT_GEMINI_MODEL,
	};
}

export function isTranslationProviderConfigured(
	provider: TranslationProvider,
	config: MiForkTranslationConfig | null,
	meta: Pick<MiMeta, 'deeplAuthKey'>,
): boolean {
	if (provider === 'deepl') return meta.deeplAuthKey != null && meta.deeplAuthKey.trim() !== '';
	if (provider === 'azure') return config?.azureApiKey != null && config.azureApiKey.trim() !== '';
	if (provider === 'plamo') return config?.plamoApiKey != null && config.plamoApiKey.trim() !== '';
	if (provider === 'gemini') return config?.geminiApiKey != null && config.geminiApiKey.trim() !== '';
	return false;
}

export async function isForkTranslatorAvailable(db: DataSource, meta: Pick<MiMeta, 'deeplAuthKey'>): Promise<boolean> {
	const config = await loadTranslationConfig(db);
	return isTranslationProviderConfigured(getActiveTranslationProvider(config), config, meta);
}

export async function saveTranslationConfig(db: DataSource, input: TranslationConfigUpdate): Promise<MiForkTranslationConfig> {
	const repo = db.getRepository(MiForkTranslationConfig);
	let row = await repo.findOneBy({ id: TRANSLATION_CONFIG_ID });
	if (row == null) {
		row = repo.create({
			id: TRANSLATION_CONFIG_ID,
			activeProvider: null,
			azureApiKey: null,
			azureRegion: null,
			plamoApiKey: null,
			plamoModel: null,
			geminiApiKey: null,
			geminiModel: null,
		});
	}

	if (input.activeProvider !== undefined) {
		if (input.activeProvider != null && !isTranslationProvider(input.activeProvider)) {
			throw new Error('Invalid translation provider');
		}
		row.activeProvider = input.activeProvider;
	}
	if (input.azureApiKey !== undefined) row.azureApiKey = normalizeNullableColumn(input.azureApiKey);
	if (input.azureRegion !== undefined) row.azureRegion = normalizeNullableColumn(input.azureRegion);
	if (input.plamoApiKey !== undefined) row.plamoApiKey = normalizeNullableColumn(input.plamoApiKey);
	if (input.plamoModel !== undefined) row.plamoModel = normalizeNullableColumn(input.plamoModel);
	if (input.geminiApiKey !== undefined) row.geminiApiKey = normalizeNullableColumn(input.geminiApiKey);
	if (input.geminiModel !== undefined) row.geminiModel = normalizeNullableColumn(input.geminiModel);
	row.updatedAt = new Date();

	return await repo.save(row);
}
