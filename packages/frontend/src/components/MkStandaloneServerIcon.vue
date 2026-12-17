<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<!--
standalone 配信（instance_url メタが別オリジンを指す。アプリの WebView など）のときだけ、
接続中のサーバーのアイコンを出す。複数サーバーのアカウントを切り替えて使うと、
いまどのサーバーにいるのかが画面から分からなくなるため。通常の Web では何も描画しない。
stacked を付けると、右隣のアバターを 8px 重ねて並べ、横幅を抑える。幅に余裕のない
投稿フォームのヘッダーで使う。親（アバターとこのアイコンを並べる要素）を
display: flex; align-items: center にして縦の中心をそろえ、このアイコンをアバターより前に置く
（後に置いたアバターが手前に描かれる）
-->
<template>
<img v-if="isStandaloneServing" v-tooltip="serverName" :class="[$style.root, { [$style.stacked]: stacked }]" :src="iconUrl" :alt="serverName"/>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { url as instanceUrl, host as instanceHost } from '@@/js/config.js';
import { instance } from '@/instance.js';

defineProps<{
	stacked?: boolean;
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

.stacked {
	/* 右隣のアバター（28px）を 8px 重ねる */
	margin-right: -8px;
	/* タップは親のアカウントボタンに通す */
	pointer-events: none;
}
</style>
