<!--
SPDX-FileCopyrightText: tpp57
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div>
	<div v-if="!loaded" style="padding: 16px">
		<MkButton style="margin: 0 auto;" primary rounded :disabled="loading" @click="load">{{ forkText('loadQuotes') }}</MkButton>
	</div>
	<template v-else>
		<div v-if="error != null" style="padding: 16px">
			<MkInfo warn>{{ error }}</MkInfo>
		</div>
		<div v-else-if="loading && items.length === 0" style="padding: 16px">
			<MkLoading/>
		</div>
		<div v-else-if="items.length === 0" style="padding: 16px; color: var(--MI_THEME-fgTransparentWeak);">
			{{ forkText('noQuotes') }}
		</div>
		<template v-else>
			<MkNoteSub v-for="(item, index) in items" :key="item.id" :note="item" :class="{ [$style.border]: index > 0 }" :detail="true"/>
			<div v-if="hasMore" style="padding: 16px">
				<MkButton style="margin: 0 auto;" rounded :disabled="loadingMore" @click="loadMore">
					{{ loadingMore ? forkText('loading') : forkText('loadMore') }}
				</MkButton>
			</div>
		</template>
	</template>
</div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import type * as Misskey from 'misskey-js';
import MkButton from '@/components/MkButton.vue';
import MkInfo from '@/components/MkInfo.vue';
import MkLoading from '@/components/global/MkLoading.vue';
import MkNoteSub from '@/components/MkNoteSub.vue';
import { forkApi } from '@/fork/api.js';
import { forkText } from '@/fork/text.js';

const props = defineProps<{
	noteId: string;
}>();

const limit = 20;
const loaded = ref(false);
const loading = ref(false);
const loadingMore = ref(false);
const hasMore = ref(false);
const error = ref<string | null>(null);
const items = ref<Misskey.entities.Note[]>([]);

async function fetchQuotes(untilId?: string): Promise<Misskey.entities.Note[]> {
	return await forkApi<Misskey.entities.Note[]>('notes/fork/quotes', {
		noteId: props.noteId,
		limit,
		...(untilId != null ? { untilId } : {}),
	});
}

async function load(): Promise<void> {
	if (loading.value) return;
	loaded.value = true;
	loading.value = true;
	error.value = null;
	try {
		const res = await fetchQuotes();
		items.value = res;
		hasMore.value = res.length >= limit;
	} catch (err) {
		error.value = err instanceof Error ? err.message : String(err);
	} finally {
		loading.value = false;
	}
}

async function loadMore(): Promise<void> {
	if (loadingMore.value || items.value.length === 0) return;
	loadingMore.value = true;
	error.value = null;
	try {
		const res = await fetchQuotes(items.value.at(-1)!.id);
		const known = new Set(items.value.map(item => item.id));
		items.value = [...items.value, ...res.filter(item => !known.has(item.id))];
		hasMore.value = res.length >= limit;
	} catch (err) {
		error.value = err instanceof Error ? err.message : String(err);
	} finally {
		loadingMore.value = false;
	}
}
</script>

<style lang="scss" module>
.border {
	border-top: solid 1px var(--MI_THEME-divider);
}
</style>
