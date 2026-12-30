/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import * as Misskey from 'misskey-js';
import { isPreviewable } from '@/utility/lightbox.js';

/**
 * ノートの添付ファイルを、本文より前に大きく見せるもの(main)と従来どおり本文の後に並べるもの(rest)に分ける。
 *
 * リモートの投稿は本文が主、画像が補足という前提で書かれていることが多いので、ローカルの投稿だけを対象にする。
 */
export function splitNoteMedia(note: Pick<Misskey.entities.Note, 'files' | 'user'>): {
	main: Misskey.entities.DriveFile[];
	rest: Misskey.entities.DriveFile[];
} {
	const files = note.files ?? [];
	if (note.user.host != null) return { main: [], rest: files };

	const isMain = (file: Misskey.entities.DriveFile) => isPreviewable(file.type) && !file.type.startsWith('audio');
	return {
		main: files.filter(file => isMain(file)),
		rest: files.filter(file => !isMain(file)),
	};
}
