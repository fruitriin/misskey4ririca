/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

// standalone 配信（instance_url メタが別オリジン。アプリの WebView など）で、配信元（シェル）が受け取った
// 共有を、独立した /share ページではなく今の画面（タイムラインなど）の上の投稿ダイアログで開く。
// シェルは window.__ririca.takePendingShare() で共有の内容（URLSearchParams の文字列。text / url / title / fileIds）を
// 一度だけ渡す。シェル側に口が無ければ何もしない（シェルは従来どおり /share へ遷移する）

import type * as Misskey from 'cherrypick-js';
import { url as instanceUrl } from '@@/js/config.js';
import * as os from '@/os.js';
import { misskeyApi } from '@/utility/misskey-api.js';

type RiricaShareBridge = {
	takePendingShare?: () => string | null;
};

// 本文の組み立ては pages/share.vue の init() と同じ（タイトル → 本文 → URL）
function composeText(params: URLSearchParams): string {
	const title = params.get('title');
	const text = params.get('text');
	const url = params.get('url');
	let noteText = '';
	if (title) {
		noteText += `[ ${title} ]\n`;
		if (text?.startsWith(title)) {
			noteText += text.replace(title, '').trimStart();
		} else if (text) {
			noteText += `${text}\n`;
		}
	} else if (text) {
		noteText += `${text}\n`;
	}
	if (url) {
		try {
			noteText += new URL(url).href;
		} catch {
			noteText += url;
		}
	}
	return noteText.trim();
}

export async function openStandaloneShare(): Promise<void> {
	if (instanceUrl === window.location.origin) return;
	const bridge = (window as unknown as { __ririca?: RiricaShareBridge }).__ririca;
	const raw = bridge?.takePendingShare?.();
	if (raw == null) return;

	const params = new URLSearchParams(raw);
	const files: Misskey.entities.DriveFile[] = [];
	const fileIds = params.get('fileIds');
	if (fileIds) {
		await Promise.all(fileIds.split(',').map(fileId => misskeyApi('drive/files/show', { fileId })
			.then(file => { files.push(file); }, () => {
				console.error(`Failed to fetch a shared file: ${fileId}`);
			})));
	}

	const initialText = composeText(params);
	await os.post({
		initialText: initialText !== '' ? initialText : undefined,
		initialFiles: files.length > 0 ? files : undefined,
	});
}
