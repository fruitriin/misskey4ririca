<!--
SPDX-FileCopyrightText: tpp57
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div class="_gaps">
	<MkInfo v-if="!enabled">{{ forkText('unavailable') }}</MkInfo>
	<template v-else>
		<div class="description">{{ forkText('description') }}</div>

		<div v-if="loading && stats == null" class="state">
			<MkLoading/>
			<div>{{ forkText('loading') }}</div>
		</div>

		<template v-else>
			<MkInfo v-if="!available">{{ forkText('unavailablePeriod') }}</MkInfo>
			<MkInfo v-else-if="error != null" warn>{{ error }}</MkInfo>
			<MkInfo v-else-if="stats != null && stats.notesCount === 0" warn>{{ forkText('empty') }}</MkInfo>

			<div v-if="available && error == null" class="controls">
				<MkSwitch v-model="includeFollowers">
					{{ forkText('includeFollowers') }}
					<template #caption>{{ forkText('includeFollowersDescription') }}</template>
				</MkSwitch>
			</div>

			<div v-if="available && error == null" class="actions">
				<MkButton :disabled="loading" @click="regenerateStats">
					<i class="ti ti-refresh"></i> {{ loading ? forkText('regenerating') : forkText('regenerate') }}
				</MkButton>
				<MkButton v-if="stats != null && stats.notesCount > 0" :disabled="generating" @click="generateImage">
					<i class="ti ti-photo"></i> {{ generating ? forkText('generating') : forkText('generateImage') }}
				</MkButton>
				<MkButton v-if="imageUrl != null" primary :disabled="sharing" @click="share">
					<i class="ti ti-share"></i> {{ sharing ? forkText('sharing') : forkText('share') }}
				</MkButton>
				<a v-if="imageUrl != null" class="_button" :href="imageUrl" :download="fileName">
					<i class="ti ti-download"></i> {{ forkText('download') }}
				</a>
			</div>

			<div v-if="stats != null && stats.notesCount > 0" class="summary">
				<div class="generatedAt" v-if="generatedAt != null">{{ new Date(generatedAt).toLocaleString() }}</div>
				<img v-if="imageUrl != null" class="preview" :src="imageUrl" :alt="forkText('imageAlt', { year: year ?? '' })">
				<div v-else-if="generating" class="state"><MkLoading/><div>{{ forkText('generating') }}</div></div>
			</div>

			<div v-if="stats != null && stats.notesCount > 0" class="stats">
				<div class="stat"><span>{{ forkText('statPosts') }}</span><strong>{{ stats.notesCount }}</strong></div>
				<div class="stat"><span>{{ forkText('statActiveDays') }}</span><strong>{{ stats.activeDays }}{{ forkText('days') }}</strong></div>
				<div class="stat"><span>{{ forkText('statStreak') }}</span><strong>{{ stats.longestStreak }}{{ forkText('days') }}</strong></div>
				<div class="stat"><span>{{ forkText('statReceived') }}</span><strong>{{ stats.totalReceivedReactions }}</strong></div>
			</div>
		</template>
	</template>
</div>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import MkButton from '@/components/MkButton.vue';
import MkInfo from '@/components/MkInfo.vue';
import MkLoading from '@/components/global/MkLoading.vue';
import MkSwitch from '@/components/MkSwitch.vue';
import { definePage } from '@/page.js';
import { $i } from '@/i.js';
import * as os from '@/os.js';
import { uploadFile } from '@/utility/drive.js';
import { forkApi } from '@/fork/api.js';
import { isForkFlagEnabled } from '@/fork/flags.js';
import { forkText } from '@/fork/text.js';
import { renderAnnualRecapImage } from './image.js';
import type { AnnualRecapResponse, AnnualRecapStats } from './types.js';

const enabled = isForkFlagEnabled('annual_recap');
const includeFollowersKey = 'forkAnnualRecapIncludeFollowers';

const loading = ref(false);
const generating = ref(false);
const sharing = ref(false);
const available = ref(false);
const year = ref<number | null>(null);
const generatedAt = ref<string | null>(null);
const stats = ref<AnnualRecapStats | null>(null);
const error = ref<string | null>(null);
const includeFollowers = ref(window.localStorage.getItem(includeFollowersKey) === 'true');
const imageUrl = ref<string | null>(null);
let imageBlob: Blob | null = null;

const fileName = computed(() => `annual-recap-${year.value ?? new Date().getFullYear()}.png`);

function revokeImageUrl(): void {
	if (imageUrl.value != null) {
		URL.revokeObjectURL(imageUrl.value);
		imageUrl.value = null;
		imageBlob = null;
	}
}

async function generateImage(): Promise<void> {
	if (stats.value == null || year.value == null || $i == null) return;
	generating.value = true;
	try {
		const blob = await renderAnnualRecapImage({
			stats: stats.value,
			year: year.value,
			name: $i.name,
			username: $i.username,
		});
		revokeImageUrl();
		imageBlob = blob;
		imageUrl.value = URL.createObjectURL(blob);
	} catch (err) {
		await os.alert({ type: 'error', text: err instanceof Error ? err.message : forkText('failed') });
	} finally {
		generating.value = false;
	}
}

async function load(regenerate = false): Promise<void> {
	if (!enabled) return;
	loading.value = true;
	error.value = null;
	try {
		const res = await forkApi<AnnualRecapResponse>('i/fork/annual-recap', {
			includeFollowers: includeFollowers.value,
			regenerate,
		});
		available.value = res.available;
		year.value = res.year;
		generatedAt.value = res.generatedAt ?? null;
		stats.value = res.stats;
		if (!res.available) {
			revokeImageUrl();
			return;
		}
		if (res.stats != null && res.stats.notesCount > 0) {
			await generateImage();
		} else {
			revokeImageUrl();
		}
	} catch (err) {
		error.value = err instanceof Error ? err.message : forkText('failed');
	} finally {
		loading.value = false;
	}
}

async function regenerateStats(): Promise<void> {
	await load(true);
}

async function share(): Promise<void> {
	if (imageBlob == null || year.value == null || sharing.value) return;
	sharing.value = true;
	try {
		const file = new File([imageBlob], fileName.value, { type: 'image/png' });
		const { filePromise } = uploadFile(file, { name: fileName.value });
		const uploaded = await filePromise;
		await os.post({
			initialText: forkText('shareText', { year: year.value }),
			initialFiles: [uploaded],
			instant: true,
		});
	} catch (err) {
		await os.alert({ type: 'error', text: err instanceof Error ? err.message : forkText('shareFailed') });
	} finally {
		sharing.value = false;
	}
}

watch(includeFollowers, value => {
	window.localStorage.setItem(includeFollowersKey, value ? 'true' : 'false');
	void load(false);
});

onMounted(() => {
	void load(false);
});

onBeforeUnmount(() => {
	revokeImageUrl();
});

definePage(() => ({
	title: forkText('title'),
	icon: 'ti ti-gift',
}));
</script>

<style lang="scss" scoped>
.description {
	color: var(--MI_THEME-fgTransparentWeak);
	font-size: 92%;
}

.controls {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 12px;
}

.actions {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 10px;
}

.preview {
	display: block;
	width: min(100%, 960px);
	height: auto;
	border-radius: var(--MI-radius);
	border: solid 1px var(--MI_THEME-divider);
}

.state {
	display: grid;
	place-items: center;
	gap: 10px;
	padding: 32px 0;
	color: var(--MI_THEME-fgTransparentWeak);
}

.generatedAt {
	color: var(--MI_THEME-fgTransparentWeak);
	font-size: 86%;
}

.summary {
	display: grid;
	gap: 8px;
}

.stats {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
	gap: 10px;
}

.stat {
	display: grid;
	gap: 4px;
	padding: 12px 14px;
	border-radius: var(--MI-radius);
	background: var(--MI_THEME-panel);
	border: solid 1px var(--MI_THEME-divider);

	span {
		color: var(--MI_THEME-fgTransparentWeak);
		font-size: 86%;
	}

	strong {
		font-size: 120%;
	}
}
</style>
