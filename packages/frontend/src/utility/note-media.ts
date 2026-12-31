/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import * as Misskey from 'misskey-js';
import { isPreviewable } from '@/utility/lightbox.js';

/**
 * ノートの添付ファイルを、大きく見せる画像・動画(main)と、一覧で並べるそれ以外(rest)に分ける。
 * mediaFirstがtrueなら、mainもrestも本文より前に置く。
 *
 * リモートの投稿は本文が主、添付ファイルが補足という前提で書かれていることが多いので、includeRemoteを指定しない限りローカルの投稿だけを対象にする。
 */
export function splitNoteMedia(note: Pick<Misskey.entities.Note, 'files' | 'user'>, includeRemote = false): {
	mediaFirst: boolean;
	main: Misskey.entities.DriveFile[];
	rest: Misskey.entities.DriveFile[];
} {
	const files = note.files ?? [];
	if (files.length === 0 || (note.user.host != null && !includeRemote)) return { mediaFirst: false, main: [], rest: files };

	const isMain = (file: Misskey.entities.DriveFile) => isPreviewable(file.type) && !file.type.startsWith('audio');
	return {
		mediaFirst: true,
		main: files.filter(file => isMain(file)),
		rest: files.filter(file => !isMain(file)),
	};
}
