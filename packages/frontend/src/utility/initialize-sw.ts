/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { lang, url } from '@@/js/config.js';

export async function initializeSw() {
	if (!('serviceWorker' in navigator)) return;
	// When served standalone (instance_url meta points to another origin),
	// /sw.js does not exist on the serving origin.
	if (url !== window.location.origin) return;

	navigator.serviceWorker.register('/sw.js', { scope: '/', type: 'classic' });
	navigator.serviceWorker.ready.then(registration => {
		registration.active?.postMessage({
			msg: 'initialize',
			lang,
		});
	});
}
