/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { nextTick, onBeforeUnmount, provide, ref, watch } from 'vue';
import type { Ref } from 'vue';
import { DI } from '@/di.js';
import { i18n } from '@/i18n.js';
import * as os from '@/os.js';
import { registerExclusivePlayback } from '@/utility/exclusive-playback.js';
import { isTouchUsing } from '@/utility/touch.js';

const CONTROLS_HIDE_DELAY = 2500;

/** 見えている割合がこれを下回ったら画面外とみなす (カルーセルで隣に送ったときは、辺が接したままなので0では判定できない) */
const OFFSCREEN_RATIO = 0.1;

/** ノートの中など、ビューアーを開かずその場で動画・音声を再生するための状態管理 */
export function useInlineMediaPlayer(mediaEl: Readonly<Ref<HTMLVideoElement | HTMLAudioElement | null>>, options: {
	hide: Ref<boolean>;
	/** 画面外に出たら一時停止する */
	pauseWhenOffscreen: boolean;
}) {
	provide(DI.mkLightboxItemMediaEl, mediaEl);

	/** 一度でも再生を始めたか。始めるまではメディアを読み込まない */
	const started = ref(false);
	const isPlaying = ref(false);
	const isBuffering = ref(false);
	const controlsShowing = ref(true);
	let controlsTimer: number | null = null;

	function play() {
		// 読み込みの失敗はerrorイベント側で扱う
		mediaEl.value?.play().catch(err => {
			if (_DEV_) console.warn('Failed to play media:', err);
		});
	}

	async function start(ev?: MouseEvent) {
		started.value = true;
		await nextTick();
		play();

		// キーボードで押した場合は、押したボタンが消えてフォーカスが失われるので操作部品に移す
		if (ev?.detail === 0 && mediaEl.value != null) {
			const playButton = mediaEl.value.parentElement?.querySelector<HTMLElement>('[data-media-play-button]');
			(playButton ?? mediaEl.value).focus({ preventScroll: true });
		}
	}

	function togglePlay() {
		if (mediaEl.value == null) return;
		if (mediaEl.value.paused) {
			play();
		} else {
			mediaEl.value.pause();
		}
	}

	function showControls() {
		controlsShowing.value = true;
		if (controlsTimer != null) window.clearTimeout(controlsTimer);
		controlsTimer = window.setTimeout(() => {
			controlsShowing.value = false;
		}, CONTROLS_HIDE_DELAY);
	}

	/** 映像部分が押されたとき。タッチでは、操作部品が隠れていればまずそれを出す */
	function onSurfaceClick() {
		if (isTouchUsing && isPlaying.value && !controlsShowing.value) {
			showControls();
			return;
		}
		togglePlay();
		showControls();
	}

	watch(mediaEl, (el, _, onCleanup) => {
		if (el == null) return;

		const abortController = new AbortController();
		const signal = abortController.signal;
		el.addEventListener('play', () => { isPlaying.value = true; showControls(); }, { signal });
		el.addEventListener('pause', () => { isPlaying.value = false; isBuffering.value = false; }, { signal });
		el.addEventListener('ended', () => { isPlaying.value = false; isBuffering.value = false; }, { signal });
		el.addEventListener('waiting', () => { isBuffering.value = true; }, { signal });
		el.addEventListener('playing', () => { isBuffering.value = false; }, { signal });

		el.addEventListener('error', () => {
			// 最初の状態に戻して、もう一度押せるようにする
			started.value = false;
			os.toast(i18n.ts.cannotLoad);
		}, { signal });

		const unregister = registerExclusivePlayback(el);

		const observer = options.pauseWhenOffscreen ? new IntersectionObserver(entries => {
			if (entries.at(-1)!.intersectionRatio >= OFFSCREEN_RATIO) return;
			if (window.document.pictureInPictureElement === el || window.document.fullscreenElement === el) return;
			el.pause();
		}, { threshold: [0, OFFSCREEN_RATIO] }) : null;
		observer?.observe(el);

		onCleanup(() => {
			abortController.abort();
			unregister();
			observer?.disconnect();
			el.pause();
			isPlaying.value = false;
			isBuffering.value = false;
		});
	}, { flush: 'post' });

	watch(options.hide, (hide) => {
		if (hide) started.value = false;
	});

	onBeforeUnmount(() => {
		if (controlsTimer != null) window.clearTimeout(controlsTimer);
	});

	return {
		started,
		isPlaying,
		isBuffering,
		controlsShowing,
		start,
		togglePlay,
		showControls,
		onSurfaceClick,
		pause: () => mediaEl.value?.pause(),
		getCurrentTime: () => mediaEl.value?.currentTime ?? 0,
	};
}
