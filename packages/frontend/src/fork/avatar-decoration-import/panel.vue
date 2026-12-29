<!--
SPDX-FileCopyrightText: tpp57
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div v-if="visible" class="_gaps">
	<MkInfo>{{ forkText('avatarDecorationImportHint') }}</MkInfo>

	<FormSplit>
		<MkInput v-model="queryName" type="search" autocapitalize="off">
			<template #prefix><i class="ti ti-search"></i></template>
			<template #label>{{ forkText('avatarDecorationSearchRemote') }}</template>
		</MkInput>
		<MkInput v-model="queryHost" type="search" autocapitalize="off">
			<template #prefix><i class="ti ti-world"></i></template>
			<template #label>{{ forkText('avatarDecorationHost') }}</template>
			<template #caption>例: b.test</template>
		</MkInput>
	</FormSplit>

	<div class="toolbar">
		<MkButton :disabled="loading" @click="load">
			<i class="ti ti-refresh"></i>
			{{ loading ? forkText('avatarDecorationLoading') : forkText('avatarDecorationRefresh') }}
		</MkButton>
	</div>

	<MkInfo v-if="error != null" warn>{{ error }}</MkInfo>

	<div v-if="loading && candidates.length === 0" class="state">
		<MkLoading/>
		<div>{{ forkText('avatarDecorationLoading') }}</div>
	</div>
	<div v-else-if="filtered.length === 0" class="state">{{ forkText('avatarDecorationRemoteEmpty') }}</div>
	<div v-else class="grid">
		<div v-for="candidate in filtered" :key="`${candidate.host}:${candidate.sourceId}`" v-panel class="card">
			<div class="preview">
				<img :src="candidate.url" referrerpolicy="no-referrer" loading="lazy" alt="">
			</div>
			<div class="name">{{ candidate.name }}</div>
			<div class="meta">{{ candidate.host }}</div>
			<div class="meta">ID: {{ candidate.sourceId }}</div>
			<div v-if="candidate.description" class="description">{{ candidate.description }}</div>
			<MkButton
				class="importButton"
				:primary="!candidate.imported"
				:disabled="candidate.imported || importing != null"
				small
				@click="doImport(candidate)"
			>
				<i :class="candidate.imported ? 'ti ti-check' : 'ti ti-download'"></i>
				{{ candidate.imported ? forkText('avatarDecorationImported') : importing === `${candidate.host}:${candidate.sourceId}` ? forkText('avatarDecorationImporting') : forkText('avatarDecorationImport') }}
			</MkButton>
		</div>
	</div>
</div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue';
import MkButton from '@/components/MkButton.vue';
import MkInfo from '@/components/MkInfo.vue';
import MkInput from '@/components/MkInput.vue';
import MkLoading from '@/components/global/MkLoading.vue';
import FormSplit from '@/components/form/split.vue';
import { $i } from '@/i.js';
import { forkApi } from '@/fork/api.js';
import { isForkFlagEnabled } from '@/fork/flags.js';
import { forkText } from '@/fork/text.js';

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
const queryName = ref('');
const queryHost = ref('');
const loading = ref(false);
const importing = ref<string | null>(null);
const error = ref<string | null>(null);

const filtered = computed(() => {
	const name = queryName.value.trim().toLowerCase();
	const host = queryHost.value.trim().toLowerCase();
	return candidates.value.filter(candidate => {
		if (host !== '' && !candidate.host.toLowerCase().includes(host)) return false;
		if (name === '') return true;
		return candidate.name.toLowerCase().includes(name)
			|| candidate.sourceId.toLowerCase().includes(name)
			|| candidate.description.toLowerCase().includes(name);
	});
});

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
.toolbar {
	display: flex;
	justify-content: flex-end;
}

.grid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
	gap: 12px;
}

.card {
	display: grid;
	gap: 6px;
	padding: 12px;
	border-radius: 8px;
	text-align: center;
}

.preview {
	display: grid;
	place-items: center;
	height: 120px;
	border-radius: 8px;
	background: var(--MI_THEME-bg);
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

.importButton {
	margin-top: 4px;
}

.state {
	display: grid;
	place-items: center;
	gap: 6px;
	padding: 20px 0;
	color: var(--MI_THEME-fgTransparentWeak);
}
</style>
