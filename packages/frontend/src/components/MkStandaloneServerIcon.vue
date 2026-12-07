<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<!--
standalone 配信（instance_url メタが別オリジンを指す。アプリの WebView など）のときだけ、
接続中のサーバーのアイコンを出す。複数サーバーのアカウントを切り替えて使うと、
いまどのサーバーにいるのかが画面から分からなくなるため。通常の Web では何も描画しない。
behind を付けると、アバターの裏に置いて左上からのぞかせる。横幅を取らないので、
幅に余裕のない投稿フォームのヘッダーで使う。親（アバターを包む要素）に position: relative と
isolation: isolate が要る（z-index: -1 で親の中のアバターや装飾より後ろに回し、
親の外の背景より後ろには行かせないため）
-->
<template>
<img v-if="isStandaloneServing" v-tooltip="serverName" :class="[$style.root, { [$style.behind]: behind }]" :src="iconUrl" :alt="serverName"/>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { url as instanceUrl, host as instanceHost } from '@@/js/config.js';
import { instance } from '@/instance.js';

defineProps<{
	behind?: boolean;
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

.behind {
	position: absolute;
	/* アバター（28px）の左上から一部をのぞかせる */
	left: -8px;
	top: -4px;
	/* アバターと装飾（MkAvatar の .decoration）の後ろに回す */
	z-index: -1;
	/* タップは手前のアカウントボタンに通す */
	pointer-events: none;
}
</style>
