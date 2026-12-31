/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

let current: HTMLMediaElement | null = null;

/**
 * 音の出るメディアが同時に複数再生されないようにする。
 * 登録した要素が音ありで再生されると、それまで再生していた(登録済みの)要素を一時停止する。
 *
 * @returns 登録を解除する関数
 */
export function registerExclusivePlayback(el: HTMLMediaElement): () => void {
	const abortController = new AbortController();
	const signal = abortController.signal;

	const claim = () => {
		// ミュート中のものは他の再生を邪魔しない
		if (el.paused || el.muted || current === el) return;
		const previous = current;
		current = el;
		previous?.pause();
	};
	const release = () => {
		if (current === el) current = null;
	};

	el.addEventListener('play', claim, { signal });
	el.addEventListener('volumechange', claim, { signal });
	el.addEventListener('pause', release, { signal });
	claim();

	return () => {
		abortController.abort();
		release();
	};
}
