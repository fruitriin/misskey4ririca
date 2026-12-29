/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import * as fs from 'node:fs';
import { resolve } from 'node:path';

export function multipartRoot(rootDir: string): string {
	return resolve(rootDir, '.fork-multipart');
}

export function multipartUploadDir(rootDir: string, uploadId: string): string {
	return resolve(multipartRoot(rootDir), uploadId);
}

export async function ensureMultipartUploadDir(rootDir: string, uploadId: string): Promise<string> {
	const root = multipartRoot(rootDir);
	const dir = multipartUploadDir(rootDir, uploadId);
	await fs.promises.mkdir(root, { recursive: true, mode: 0o700 });
	await fs.promises.mkdir(dir, { recursive: true, mode: 0o700 });
	return dir;
}

export function multipartPartPath(dir: string, partNumber: number): string {
	return resolve(dir, `part_${partNumber}`);
}

export async function removeMultipartUploadDir(rootDir: string, uploadId: string): Promise<void> {
	await fs.promises.rm(multipartUploadDir(rootDir, uploadId), { recursive: true, force: true }).catch(() => undefined);
}
