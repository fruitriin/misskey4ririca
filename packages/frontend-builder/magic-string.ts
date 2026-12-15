/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

// MissRirica: packages/frontend は magic-string に直接依存していないので、
// frontend の vite プラグイン（lib/rollup-plugin-unwind-css-module-class-name.ts）はここを経由して使う。
export { default } from 'magic-string';
