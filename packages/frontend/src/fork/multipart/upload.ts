/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import * as Misskey from 'misskey-js';
import { apiUrl } from '@@/js/config.js';
import { $i } from '@/i.js';
import { globalEvents } from '@/events.js';

type MultipartUploadOptions = {
	name?: string;
	folderId?: string | null;
	isSensitive?: boolean;
	caption?: string | null;
	onProgress?: (ctx: { total: number; loaded: number }) => void;
};

type MultipartUploadResult = {
	filePromise: Promise<Misskey.entities.DriveFile>;
	abort: () => void;
};

const MAX_STANDARD_UPLOAD_SIZE = 95 * 1024 * 1024;
export const FORK_MULTIPART_MAX_FILE_SIZE = 2 * 1024 * 1024 * 1024;

function chunkSizeFor(fileSize: number): number {
	if (fileSize <= 1024 * 1024 * 1024) return 20 * 1024 * 1024;
	return 50 * 1024 * 1024;
}

async function parseError(res: Response): Promise<string> {
	try {
		const body = await res.json();
		return body?.error?.message ?? `HTTP ${res.status}`;
	} catch {
		return `HTTP ${res.status}`;
	}
}

export function uploadFileMultipart(file: File | Blob, options: MultipartUploadOptions = {}): MultipartUploadResult {
	const controller = new AbortController();
	let aborted = false;
	let uploadId: string | null = null;

	const abort = () => {
		aborted = true;
		controller.abort();
		if (uploadId != null && $i != null) {
			void window.fetch(`${apiUrl}/drive/fork/abort-multipart-upload`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ i: $i.token, id: uploadId }),
			}).catch(() => undefined);
		}
	};

	const filePromise = (async () => {
		if ($i == null) throw new Error('Not logged in');
		if (file.size > FORK_MULTIPART_MAX_FILE_SIZE) throw new Error('File too large');
		if (file.size <= MAX_STANDARD_UPLOAD_SIZE) throw new Error('Multipart upload requires a file larger than 95MB');

		const name = options.name ?? (file instanceof File ? file.name : 'untitled');
		const chunkSize = chunkSizeFor(file.size);
		const totalParts = Math.ceil(file.size / chunkSize);
		options.onProgress?.({ total: file.size, loaded: 0 });

		const createRes = await window.fetch(`${apiUrl}/drive/fork/create-multipart-upload`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				i: $i.token,
				name,
				folderId: options.folderId ?? null,
				comment: options.caption ?? null,
				isSensitive: options.isSensitive ?? false,
				force: true,
				totalSize: file.size,
				totalParts,
			}),
		});
		if (!createRes.ok) throw new Error(await parseError(createRes));
		const created = await createRes.json() as { id: string };
		uploadId = created.id;

		try {
			let loaded = 0;
			for (let partNumber = 1; partNumber <= totalParts; partNumber++) {
				if (aborted) throw new DOMException('Upload aborted', 'AbortError');
				const start = (partNumber - 1) * chunkSize;
				const end = Math.min(partNumber * chunkSize, file.size);
				const chunk = file.slice(start, end);
				const form = new FormData();
				form.append('i', $i.token);
				form.append('id', uploadId);
				form.append('partNumber', String(partNumber));
				form.append('file', chunk, `part_${partNumber}`);
				const partRes = await window.fetch(`${apiUrl}/drive/fork/upload-multipart-part`, {
					method: 'POST',
					body: form,
					signal: controller.signal,
				});
				if (!partRes.ok) throw new Error(await parseError(partRes));
				loaded += chunk.size;
				options.onProgress?.({ total: file.size, loaded });
			}

			const completeRes = await window.fetch(`${apiUrl}/drive/fork/complete-multipart-upload`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ i: $i.token, id: uploadId }),
			});
			if (!completeRes.ok) throw new Error(await parseError(completeRes));
			const driveFile = await completeRes.json() as Misskey.entities.DriveFile;
			uploadId = null;
			globalEvents.emit('driveFileCreated', driveFile);
			return driveFile;
		} catch (err) {
			if (uploadId != null) {
				await window.fetch(`${apiUrl}/drive/fork/abort-multipart-upload`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ i: $i.token, id: uploadId }),
				}).catch(() => undefined);
				uploadId = null;
			}
			throw err;
		}
	})();

	return { filePromise, abort };
}
