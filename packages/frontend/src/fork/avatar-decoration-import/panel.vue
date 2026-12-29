<!--
SPDX-FileCopyrightText: tpp57
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div v-if="visible" class="panel _gaps">
	<div class="header">
		<div>
			<strong>連合先から届いたリモート装飾</strong>
			<div class="caption">インポートすると全ユーザーが通常の装飾として使えるようになります。</div>
		</div>
		<MkButton :disabled="loading" @click="load">{{ loading ? '読み込み中...' : '更新' }}</MkButton>
	</div>

	<MkInfo v-if="error != null" warn>{{ error }}</MkInfo>

	<div v-if="loading && candidates.length === 0" class="state"><MkLoading/></div>
	<div v-else-if="candidates.length === 0" class="state">リモート装飾の候補はまだありません。</div>
	<div v-else class="grid">
		<div v-for="candidate in candidates" :key="`${candidate.host}:${candidate.sourceId}`" class="card">
			<div class="preview">
				<img :src="candidate.url" referrerpolicy="no-referrer" loading="lazy" alt="">
			</div>
			<div class="name">{{ candidate.name }}</div>
			<div class="meta">{{ candidate.host }} / {{ candidate.sourceId }}</div>
			<div v-if="candidate.description" class="description">{{ candidate.description }}</div>
			<MkButton
				:primary="!candidate.imported"
				:disabled="candidate.imported || importing != null"
				@click="doImport(candidate)"
			>
				{{ candidate.imported ? 'インポート済み' : importing === `${candidate.host}:${candidate.sourceId}` ? 'インポート中...' : 'インポート' }}
			</MkButton>
		</div>
	</div>
</div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue';
import MkButton from '@/components/MkButton.vue';
import MkInfo from '@/components/MkInfo.vue';
import MkLoading from '@/components/global/MkLoading.vue';
import { $i } from '@/i.js';
import { forkApi } from '@/fork/api.js';
import { isForkFlagEnabled } from '@/fork/flags.js';

type Candidate = {
	host: string;
	sourceId: string;
	url: string;
	name: string;
	description: string;
	category: string | null;
	imported: boolean;
};

const emit = defineEmits<{
	(ev: 'imported'): void;
}>();

const enabled = isForkFlagEnabled('avatar_decoration_import');
const visible = computed(() => enabled && $i?.isAdmin === true);
const candidates = ref<Candidate[]>([]);
const loading = ref(false);
const importing = ref<string | null>(null);
const error = ref<string | null>(null);

async function load(): Promise<void> {
	if (!visible.value) return;
	loading.value = true;
	error.value = null;
	try {
		candidates.value = await forkApi<Candidate[]>('admin/fork/avatar-decorations/candidates');
	} catch (err) {
		error.value = err instanceof Error ? err.message : String(err);
	} finally {
		loading.value = false;
	}
}

async function doImport(candidate: Candidate): Promise<void> {
	const key = `${candidate.host}:${candidate.sourceId}`;
	if (importing.value != null || candidate.imported) return;
	importing.value = key;
	error.value = null;
	try {
		await forkApi('admin/fork/avatar-decorations/import', {
			host: candidate.host,
			sourceId: candidate.sourceId,
		});
		candidate.imported = true;
		emit('imported');
	} catch (err) {
		error.value = err instanceof Error ? err.message : String(err);
	} finally {
		importing.value = null;
	}
}

onMounted(() => {
	void load();
});
</script>

<style lang="scss" scoped>
.header {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 12px;
}

.caption {
	margin-top: 4px;
	color: var(--MI_THEME-fgTransparentWeak);
	font-size: 88%;
}

.grid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
	gap: 12px;
}

.card {
	display: grid;
	gap: 8px;
	padding: 12px;
	border: solid 1px var(--MI_THEME-divider);
	border-radius: var(--MI-radius);
	background: var(--MI_THEME-panel);
}

.preview {
	display: grid;
	place-items: center;
	height: 120px;
	background: var(--MI_THEME-bg);
	border-radius: 8px;
	overflow: hidden;
}

.preview img {
	max-width: 100%;
	max-height: 100%;
	object-fit: contain;
}

.name {
	font-weight: 700;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.meta,
.description {
	color: var(--MI_THEME-fgTransparentWeak);
	font-size: 82%;
	overflow: hidden;
	text-overflow: ellipsis;
}

.description {
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
}

.state {
	display: grid;
	place-items: center;
	padding: 20px 0;
	color: var(--MI_THEME-fgTransparentWeak);
}
</style>
