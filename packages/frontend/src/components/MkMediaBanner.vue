<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<button v-if="hide" class="_button" :class="[$style.root, $style.sensitive]" @click="reveal" @keydown.enter.stop>
	<i class="ti ti-alert-triangle" :class="$style.icon"></i>
	<span :class="$style.body">
		<b :class="$style.name">{{ i18n.ts.sensitive }}</b>
		<span :class="$style.info">{{ i18n.ts.clickToShow }}</span>
	</span>
</button>
<a
	v-else
	ref="linkEl"
	:class="[$style.root, $style.download]"
	:href="media.url"
	:title="media.name"
	:download="media.name"
	@keydown.enter.stop
>
	<i :class="[icon, $style.icon]"></i>
	<span :class="$style.body">
		<b :class="$style.name">{{ media.name }}</b>
		<span :class="$style.info"><i class="ti ti-download"></i> {{ info }}</span>
	</span>
</a>
</template>

<script lang="ts" setup>
import { computed, nextTick, ref, useTemplateRef } from 'vue';
import * as Misskey from 'misskey-js';
import { i18n } from '@/i18n.js';
import bytes from '@/filters/bytes.js';
import { shouldHideFileByDefault, canRevealFile } from '@/utility/sensitive-file.js';

const props = defineProps<{
	media: Misskey.entities.DriveFile;
}>();

const linkEl = useTemplateRef('linkEl');
const hide = ref(shouldHideFileByDefault(props.media));

const icon = computed(() => {
	const type = props.media.type;
	if (type.startsWith('audio/')) return 'ti ti-file-music';
	if (type.startsWith('text/') || type.endsWith('/pdf')) return 'ti ti-file-text';
	if (/zip|compressed|x-tar|x-bzip|java-archive/.test(type)) return 'ti ti-file-zip';
	return 'ti ti-file';
});

// 名前が長くて省略されても種類が分かるよう、拡張子を別に出す
const info = computed(() => {
	const extension = props.media.name.match(/\.([a-z0-9]{1,8})$/i)?.[1].toUpperCase();
	return [extension, bytes(props.media.size)].filter(x => x != null).join(' · ');
});

async function reveal() {
	if (!(await canRevealFile(props.media))) {
		return;
	}

	hide.value = false;

	// 押したボタンが消えてフォーカスが失われるので、入れ替わったリンクに移す
	await nextTick();
	linkEl.value?.focus({ preventScroll: true });
}
</script>

<style lang="scss" module>
.root {
	display: flex;
	align-items: center;
	gap: 10px;
	box-sizing: border-box;
	width: 100%;
	min-width: 0;
	min-height: 60px;
	padding: 10px 12px;
	border: solid 1px var(--MI_THEME-divider);
	border-radius: 8px;
	font-size: 12px;
	line-height: 1.4;
	text-align: left;

	&:focus-visible {
		outline: solid 2px var(--MI_THEME-focus);
		outline-offset: -2px;
	}
}

.download {
	background: var(--MI_THEME-buttonBg);
	color: var(--MI_THEME-fg);

	&:hover {
		background: var(--MI_THEME-buttonHoverBg);
		text-decoration: none;
	}
}

.sensitive {
	background: #111;
	color: #fff;
}

.icon {
	flex-shrink: 0;
	font-size: 24px;
}

.body {
	flex: 1;
	min-width: 0;
}

.name {
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	overflow: hidden;
	overflow-wrap: anywhere;
}

.info {
	display: block;
	opacity: 0.7;
}
</style>
