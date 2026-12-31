/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { afterEach, assert, beforeEach, describe, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/vue';
import type * as Misskey from 'misskey-js';
import { components } from '@/components/index.js';
import { directives } from '@/directives/index.js';
import { registerExclusivePlayback } from '@/utility/exclusive-playback.js';
import MkMediaAudio from '@/components/MkMediaAudio.vue';
import MkMediaVideo from '@/components/MkMediaVideo.vue';

class FakeMedia extends EventTarget {
	paused = true;
	muted = false;
	play() { this.paused = false; this.dispatchEvent(new Event('play')); }
	pause() { this.paused = true; this.dispatchEvent(new Event('pause')); }
	unmute() { this.muted = false; this.dispatchEvent(new Event('volumechange')); }
}

function setup(muted = false) {
	const media = new FakeMedia();
	media.muted = muted;
	return { media, unregister: registerExclusivePlayback(media as unknown as HTMLMediaElement) };
}

function file(type: string): Misskey.entities.DriveFile {
	return {
		id: 'file', createdAt: '2025-01-01T00:00:00.000Z', name: 'file.bin', type, md5: '', size: 1, isSensitive: false, blurhash: null,
		properties: { width: 400, height: 300 }, url: 'https://example.com/file', thumbnailUrl: 'https://example.com/thumb',
		comment: null, folderId: null, folder: null, userId: null, user: null,
	} as unknown as Misskey.entities.DriveFile;
}

describe('registerExclusivePlayback', () => {
	test('別のものを再生すると、前の再生が止まる', () => {
		const a = setup(), b = setup();
		a.media.play();
		b.media.play();
		assert.isTrue(a.media.paused);
		assert.isFalse(b.media.paused);
	});

	test('ミュート中の再生は他を止めず、ミュートを解除すると止める', () => {
		const a = setup(), b = setup(true);
		a.media.play();
		b.media.play();
		assert.isFalse(a.media.paused);
		b.media.unmute();
		assert.isTrue(a.media.paused);
	});

	test('登録を解除したものには影響しない', () => {
		const a = setup(), b = setup();
		a.media.play();
		a.unregister();
		b.media.play();
		assert.isFalse(a.media.paused);
	});
});

describe('その場での再生', () => {
	beforeEach(() => {
		vi.stubGlobal('IntersectionObserver', class {
			observe() {}
			disconnect() {}
		});
		vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
	});

	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	test.each([
		['動画', MkMediaVideo, { video: file('video/mp4') }, 'video[src]'],
		['音声', MkMediaAudio, { audio: file('audio/mpeg') }, 'audio'],
	] as const)('%sは押すとビューアーを開かずに再生し、拡大ボタンでビューアーを開く', async (_, component, props, selector) => {
		const { container, emitted } = render(component as typeof MkMediaVideo, {
			props: props as { video: Misskey.entities.DriveFile },
			global: { directives: { ...directives, panel: {} }, components }, // v-panelはテーマの読み込みが必要
		});
		assert.notExists(container.querySelector(selector));

		await fireEvent.click(container.querySelector('.ti-player-play')!.closest('button')!);
		assert.exists(container.querySelector(selector));
		assert.isTrue(vi.mocked(HTMLMediaElement.prototype.play).mock.calls.length > 0);
		assert.isUndefined(emitted().mediaClick);

		await fireEvent.click(container.querySelector('.ti-maximize')!.closest('button')!);
		assert.lengthOf(emitted().mediaClick, 1);

		// 読み込みに失敗したら、もう一度押せる最初の状態に戻る
		await fireEvent(container.querySelector(selector)!, new Event('error'));
		assert.notExists(container.querySelector(selector));
	});
});
