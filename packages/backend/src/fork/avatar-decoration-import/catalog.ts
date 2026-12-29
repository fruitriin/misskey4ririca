/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { HttpRequestService } from '@/core/HttpRequestService.js';

export type RemoteDecorationCatalogEntry = {
	id: string;
	name: string;
	description: string;
	category: string | null;
	url: string | null;
};

function validHost(host: string): boolean {
	return /^[a-z0-9.-]+(?::\d+)?$/i.test(host) && host.length <= 256;
}

export async function fetchRemoteDecorationCatalog(http: HttpRequestService, host: string): Promise<Map<string, RemoteDecorationCatalogEntry>> {
	const result = new Map<string, RemoteDecorationCatalogEntry>();
	if (!validHost(host)) return result;
	try {
		const res = await http.send(`https://${host}/api/get-avatar-decorations`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
			body: '{}',
			timeout: 5000,
			size: 1024 * 1024,
		});
		const json = await res.json();
		if (!Array.isArray(json)) return result;
		for (const raw of json) {
			if (raw == null || typeof raw !== 'object') continue;
			const item = raw as Record<string, unknown>;
			if (typeof item.id !== 'string' || item.id === '' || item.id.length > 32) continue;
			const name = typeof item.name === 'string' && item.name.trim() !== '' ? item.name.trim().slice(0, 256) : item.id;
			const description = typeof item.description === 'string' ? item.description.slice(0, 2048) : '';
			const category = typeof item.category === 'string' && item.category.length <= 128 ? item.category : null;
			const url = typeof item.url === 'string' && item.url.startsWith('https://') && item.url.length <= 1024 ? item.url : null;
			result.set(item.id, { id: item.id, name, description, category, url });
		}
	} catch {
		// リモート側が取得できない場合は id だけの候補として表示する
	}
	return result;
}
