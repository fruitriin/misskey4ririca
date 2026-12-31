/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export type MediaComponentExposes = {
	isRevealed: () => boolean;
	/** その場での再生に対応しているもののみ */
	pause?: () => void;
	getCurrentTime?: () => number;
};
