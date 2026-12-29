/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { apiUrl } from '@@/js/config.js';
import { $i } from '@/i.js';

/** generated 型にないフォーク独自エンドポイントを呼ぶ。 */
export async function forkApi<T>(endpoint: `i/fork/${string}` | `admin/fork/${string}` | `notes/fork/${string}`, data: Record<string, unknown> = {}): Promise<T> {
	if (endpoint.includes('://')) throw new Error('invalid endpoint');
	const payload = { ...data, ...($i ? { i: $i.token } : {}) };
	const res = await window.fetch(`${apiUrl}/${endpoint}`, {
		method: 'POST',
		body: JSON.stringify(payload),
		credentials: 'omit',
		cache: 'no-cache',
		headers: { 'Content-Type': 'application/json' },
	});
	const body = res.status === 204 ? null : await res.json();
	if (res.status === 200 || res.status === 204) return body as T;
	throw body?.error ?? body;
}
