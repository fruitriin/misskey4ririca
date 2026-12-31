/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { afterEach, assert, describe, test, vi } from 'vitest';
import { nextTick, ref } from 'vue';
import { cleanup, render } from '@testing-library/vue';
import * as Misskey from 'misskey-js';
import { components } from '@/components/index.js';
import { directives } from '@/directives/index.js';
import { splitNoteMedia } from '@/utility/note-media.js';
import { DI } from '@/di.js';
import MkMediaList from '@/components/MkMediaList.vue';
import MkMediaImage from '@/components/MkMediaImage.vue';
import MkNote from '@/components/MkNote.vue';
import { preferState } from '../setup.unit.js';
import 'intersection-observer';

vi.stubGlobal('ResizeObserver', class {
	observe() {}
	unobserve() {}
	disconnect() {}
});

function file(id: string, type: string): Misskey.entities.DriveFile {
	return {
		id,
		createdAt: '2025-01-01T00:00:00.000Z',
		name: `${id}.bin`,
		type,
		md5: '',
		size: 1,
		isSensitive: false,
		blurhash: null,
		properties: { width: 400, height: 1000 },
		url: `https://example.com/${id}`,
		thumbnailUrl: `https://example.com/${id}/thumb`,
		comment: null,
		folderId: null,
		folder: null,
		userId: null,
		user: null,
	} as unknown as Misskey.entities.DriveFile;
}

function note(host: string | null, files: Misskey.entities.DriveFile[]): Misskey.entities.Note {
	return {
		id: 'note',
		createdAt: '2025-01-01T00:00:00.000Z',
		userId: 'user',
		user: { id: 'user', username: 'alice', name: 'alice', host, avatarUrl: 'https://example.com/a', avatarBlurhash: null, avatarDecorations: [], emojis: {} },
		text: 'caption text',
		cw: null,
		visibility: 'public',
		files,
		fileIds: files.map(f => f.id),
		reactions: {},
		reactionEmojis: {},
		reactionCount: 0,
		repliesCount: 0,
		renoteCount: 0,
		replyId: null,
		renoteId: null,
		reactionAcceptance: null,
	} as unknown as Misskey.entities.Note;
}

const image = file('image', 'image/png');
const video = file('video', 'video/mp4');
const audio = file('audio', 'audio/mpeg');
const zip = file('zip', 'application/zip');

afterEach(() => {
	cleanup();
});

describe('splitNoteMedia', () => {
	test('ローカルの投稿は画像と動画だけを大きく見せる側に入れる', () => {
		const { main, rest } = splitNoteMedia(note(null, [zip, image, audio, video]));
		assert.deepEqual(main.map(f => f.id), ['image', 'video']);
		assert.deepEqual(rest.map(f => f.id), ['zip', 'audio']);
	});

	test('リモートの投稿は対象外', () => {
		const { main, rest } = splitNoteMedia(note('remote.example', [image, video]));
		assert.lengthOf(main, 0);
		assert.lengthOf(rest, 2);
	});

	test('includeRemoteを指定するとリモートの投稿も対象になる', () => {
		const { main, rest } = splitNoteMedia(note('remote.example', [zip, image]), true);
		assert.deepEqual(main.map(f => f.id), ['image']);
		assert.deepEqual(rest.map(f => f.id), ['zip']);
	});
});

describe('MkMediaList carousel', () => {
	const renderList = (mediaList: Misskey.entities.DriveFile[], carousel: boolean) => render(MkMediaList, {
		props: { mediaList, carousel },
		global: { directives, components },
	});

	test('複数枚なら枚数と次へのボタンを出す', () => {
		const list = renderList([image, file('image2', 'image/png')], true);
		assert.exists(list.queryByText('1/2'));
		assert.strictEqual(list.container.querySelector('.ti-chevron-right')?.closest('button')?.getAttribute('aria-disabled'), 'false');
		assert.strictEqual(list.container.querySelector('.ti-chevron-left')?.closest('button')?.getAttribute('aria-disabled'), 'true');
	});

	test('1枚だけ、またはカルーセルでなければ枚数を出さない', () => {
		assert.notExists(renderList([image], true).queryByText('1/1'));
		assert.notExists(renderList([image, file('image2', 'image/png')], false).queryByText('1/2'));
	});
});

describe('MkMediaImage backdrop', () => {
	const hasBackdrop = (isSensitive: boolean) => {
		preferState.useBlurEffect = true;
		preferState.nsfw = 'respect';
		const { container } = render(MkMediaImage, {
			props: { image: { ...image, isSensitive }, backdrop: true },
			global: { directives, components },
		});
		return container.querySelector('img[aria-hidden="true"]') != null;
	};

	test('表示中の画像には敷き、隠しているセンシティブ画像には敷かない', () => {
		assert.isTrue(hasBackdrop(false));
		assert.isFalse(hasBackdrop(true));
	});
});

describe('MkNote', () => {
	const renderNote = (host: string | null, remoteMediaFirst = ref(false), files = [image]) => render(MkNote, {
		props: { note: note(host, files), mock: true },
		global: { directives, components, provide: { [DI.remoteMediaFirst as symbol]: remoteMediaFirst } },
	}).container;

	const mediaIsBeforeText = (container: Element, title = 'image.bin') => {
		const media = container.querySelector(`[title="${title}"]`);
		const text = [...container.querySelectorAll('._selectable')].find(el => el.textContent?.includes('caption text'));
		assert.exists(media);
		assert.exists(text);
		return (media!.compareDocumentPosition(text!) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
	};

	test('ローカルの投稿は画像が本文より前', () => {
		assert.isTrue(mediaIsBeforeText(renderNote(null)));
	});

	test('画像以外のファイルも、画像の有無によらず本文より前', () => {
		assert.isTrue(mediaIsBeforeText(renderNote(null, ref(false), [zip]), 'zip.bin'));
		assert.isTrue(mediaIsBeforeText(renderNote(null, ref(false), [zip, image]), 'zip.bin'));
		assert.isTrue(mediaIsBeforeText(renderNote('remote.example', ref(true), [zip]), 'zip.bin'));
		assert.isFalse(mediaIsBeforeText(renderNote('remote.example', ref(false), [zip]), 'zip.bin'));
	});

	test('ファイルのないノートは対象外', () => {
		assert.isFalse(splitNoteMedia(note(null, [])).mediaFirst);
	});

	test('リモートの投稿は本文が画像より前', () => {
		assert.isFalse(mediaIsBeforeText(renderNote('remote.example')));
	});

	test('スイッチを切り替えると、表示中のリモートの投稿の並びも変わる', async () => {
		const remoteMediaFirst = ref(false);
		const container = renderNote('remote.example', remoteMediaFirst);
		remoteMediaFirst.value = true;
		await nextTick();
		assert.isTrue(mediaIsBeforeText(container));
		remoteMediaFirst.value = false;
		await nextTick();
		assert.isFalse(mediaIsBeforeText(container));
	});
});
