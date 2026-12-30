<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div>
	<div ref="contentEl" :class="{ [$style.clamped]: collapsed }">
		<slot></slot>
	</div>
	<button v-if="overflowing || !collapsed" class="_button" :class="$style.toggle" :aria-expanded="!collapsed" @click="toggle()">
		{{ collapsed ? i18n.ts.showMore : i18n.ts.showLess }}
	</button>
</div>
</template>

<script lang="ts" setup>
import { onMounted, onUnmounted, ref, useTemplateRef } from 'vue';
import { i18n } from '@/i18n.js';

const contentEl = useTemplateRef('contentEl');
const collapsed = ref(true);
const overflowing = ref(false);

function checkOverflow() {
	// 展開中は測れないので、折りたたみ時の結果を維持する
	if (contentEl.value == null || !collapsed.value) return;
	overflowing.value = contentEl.value.scrollHeight > contentEl.value.clientHeight + 1;
}

const resizeObserver = new ResizeObserver(() => checkOverflow());

onMounted(() => {
	if (contentEl.value != null) resizeObserver.observe(contentEl.value);
});

onUnmounted(() => {
	resizeObserver.disconnect();
});

function toggle() {
	if (collapsed.value && !overflowing.value) return;
	collapsed.value = !collapsed.value;
}

defineExpose({
	toggle,
});
</script>

<style lang="scss" module>
.clamped {
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 3;
	overflow: hidden;
}

.toggle {
	padding: 4px 0;
	font-size: 0.9em;
	opacity: 0.7;

	&:hover {
		text-decoration: underline;
	}
}
</style>
