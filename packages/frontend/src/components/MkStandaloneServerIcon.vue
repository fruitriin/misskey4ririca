<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<!--
standalone 配信（instance_url メタが別オリジンを指す。アプリの WebView など）のときだけ、
接続中のサーバーのアイコンを出す。複数サーバーのアカウントを切り替えて使うと、
いまどのサーバーにいるのかが画面から分からなくなるため。通常の Web では何も描画しない。
badge を付けると、アバターの右下に重ねる小さなバッジにする（親に position: relative が要る）。
横幅を取らないので、幅に余裕のない投稿フォームのヘッダーで使う
-->
<template>
<img v-if="isStandaloneServing" v-tooltip="serverName" :class="[$style.root, { [$style.badge]: badge }]" :src="iconUrl" :alt="serverName"/>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { url as instanceUrl, host as instanceHost } from '@@/js/config.js';
import { instance } from '@/instance.js';

defineProps<{
	badge?: boolean;
}>();

const isStandaloneServing = instanceUrl !== window.location.origin;

// ルート相対の '/favicon.ico' は配信元（アプリ）のオリジンに解決されてしまうので、接続先のオリジンで解決する
// eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- 空文字の iconUrl も未設定として扱う
const iconUrl = computed(() => new URL(instance.iconUrl || '/favicon.ico', instanceUrl).href);
const serverName = computed(() => instance.name ?? instanceHost);
</script>

<style lang="scss" module>
.root {
	display: inline-block;
	flex-shrink: 0;
	width: 24px;
	height: 24px;
	border-radius: 6px;
	object-fit: contain;
}

.badge {
	position: absolute;
	right: -4px;
	bottom: -4px;
	/* アバターの装飾（MkAvatar の .decoration は z-index: 1）より上に出す */
	z-index: 2;
	width: 14px;
	height: 14px;
	border-radius: 4px;
	/* 透過のアイコンでもアバターや装飾と混ざらないよう、フォームの背景色で塗って縁取る */
	background: var(--MI_THEME-panel);
	box-shadow: 0 0 0 2px var(--MI_THEME-panel);
	/* タップは下のアカウントボタンに通す */
	pointer-events: none;
}
</style>
