/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { StatusError } from '@/misc/status-error.js';

export type ForkTranslationProviderErrorKind = 'rateLimited' | 'unavailable';

export class ForkTranslationProviderError extends Error {
	public readonly kind: ForkTranslationProviderErrorKind;
	public readonly statusCode?: number;

	constructor(kind: ForkTranslationProviderErrorKind, message: string, statusCode?: number) {
		super(message);
		this.name = 'ForkTranslationProviderError';
		this.kind = kind;
		this.statusCode = statusCode;
	}
}

export function classifyForkTranslationProviderError(err: unknown): ForkTranslationProviderError {
	if (err instanceof ForkTranslationProviderError) return err;
	const statusCode = err instanceof StatusError ? err.statusCode : undefined;
	const message = err instanceof Error ? err.message : String(err);
	if (statusCode === 429 || statusCode === 456 || statusCode === 402) {
		return new ForkTranslationProviderError('rateLimited', message, statusCode);
	}
	return new ForkTranslationProviderError('unavailable', message, statusCode);
}
