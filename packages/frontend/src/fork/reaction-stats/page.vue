<!--
SPDX-FileCopyrightText: tpp57
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div class="_gaps">
	<div class="tabs">
		<button class="_button" :class="['tab', { active: scope === 'user' }]" @click="setScope('user')">{{ forkText('userReactionsScope') }}</button>
		<button class="_button" :class="['tab', { active: scope === 'site' }]" @click="setScope('site')">{{ forkText('siteReactionsScope') }}</button>
	</div>

	<MkInfo v-if="error != null" warn>{{ error }}</MkInfo>

	<div v-if="loading && items.length === 0" class="state">
		<MkLoading/>
		<div>{{ forkText('loading') }}</div>
	</div>

	<template v-else-if="loaded">
		<div class="summary">
			<div class="summaryItem">
				<span>{{ forkText('reactionTotal') }}</span>
				<strong>{{ totalCount }}</strong>
			</div>
			<div class="summaryItem">
				<span>{{ forkText('reactionUnique') }}</span>
				<strong>{{ uniqueCount }}</strong>
			</div>
		</div>

		<div v-if="items.length === 0" class="state">{{ forkText('noData') }}</div>
		<div v-else class="list">
			<div v-for="item in items" :key="item.reaction" class="row">
				<div class="rank">{{ item.rank }}</div>
				<div class="reaction">{{ item.reaction }}</div>
				<div class="bar">
					<div class="barFill" :style="{ width: `${Math.min(100, item.percentage)}%` }"></div>
				</div>
				<div class="count">{{ item.count }}</div>
				<div class="percent">{{ item.percentage }}%</div>
			</div>
		</div>

		<div v-if="items.length > 0 && items.length < uniqueCount" class="more">
			<MkButton :disabled="loadingMore" @click="loadMore">{{ loadingMore ? forkText('loading') : forkText('loadMore') }}</MkButton>
		</div>
		<div v-if="generatedAt != null" class="generatedAt">{{ new Date(generatedAt).toLocaleString() }}</div>
	</template>
</div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import MkButton from '@/components/MkButton.vue';
import MkInfo from '@/components/MkInfo.vue';
import MkLoading from '@/components/global/MkLoading.vue';
import { definePage } from '@/page.js';
import { forkApi } from '@/fork/api.js';
import { isForkFlagEnabled } from '@/fork/flags.js';
import { forkText } from '@/fork/text.js';

type Scope = 'user' | 'site';
type ReactionStatItem = { rank: number; reaction: string; count: number; percentage: number };
type ReactionStatsResponse = {
	scope: Scope;
	generatedAt: string;
	totalCount: number;
	uniqueCount: number;
	hiddenTypesCount: number;
	items: ReactionStatItem[];
};

const LIMIT = 20;
const enabled = isForkFlagEnabled('reaction_stats');
const scope = ref<Scope>('user');
const items = ref<ReactionStatItem[]>([]);
const totalCount = ref(0);
const uniqueCount = ref(0);
const generatedAt = ref<string | null>(null);
const loading = ref(false);
const loadingMore = ref(false);
const loaded = ref(false);
const error = ref<string | null>(null);

async function fetchPage(offset: number): Promise<ReactionStatsResponse> {
	return await forkApi<ReactionStatsResponse>('i/fork/reaction-stats', { scope: scope.value, limit: LIMIT, offset });
}

async function load(): Promise<void> {
	if (!enabled) return;
	loading.value = true;
	error.value = null;
	try {
		const res = await fetchPage(0);
		items.value = res.items;
		totalCount.value = res.totalCount;
		uniqueCount.value = res.uniqueCount;
		generatedAt.value = res.generatedAt;
		loaded.value = true;
	} catch (err) {
		error.value = err instanceof Error ? err.message : forkText('failed');
	} finally {
		loading.value = false;
	}
}

async function loadMore(): Promise<void> {
	if (loadingMore.value || items.value.length >= uniqueCount.value) return;
	loadingMore.value = true;
	error.value = null;
	try {
		const res = await fetchPage(items.value.length);
		const known = new Set(items.value.map(item => item.reaction));
		items.value = [...items.value, ...res.items.filter(item => !known.has(item.reaction))];
		totalCount.value = res.totalCount;
		uniqueCount.value = res.uniqueCount;
		generatedAt.value = res.generatedAt;
	} catch (err) {
		error.value = err instanceof Error ? err.message : forkText('failed');
	} finally {
		loadingMore.value = false;
	}
}

function setScope(value: Scope): void {
	if (scope.value === value) return;
	scope.value = value;
	items.value = [];
	loaded.value = false;
	void load();
}

onMounted(() => {
	void load();
});

definePage(() => ({
	title: forkText('reactionStats'),
	icon: 'ti ti-chart-bar',
}));
</script>

<style lang="scss" scoped>
.tabs {
	display: flex;
	gap: 8px;
	flex-wrap: wrap;
}

.tab {
	padding: 8px 14px;
	border-radius: var(--MI-radius);
	border: solid 1px var(--MI_THEME-divider);
	background: var(--MI_THEME-panel);
}

.tab.active {
	border-color: var(--MI_THEME-accent);
	color: var(--MI_THEME-accent);
	font-weight: 700;
}

.summary {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
	gap: 10px;
}

.summaryItem {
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
		font-size: 130%;
	}
}

.list {
	display: grid;
	gap: 6px;
}

.row {
	display: grid;
	grid-template-columns: 28px minmax(80px, 1.2fr) 2fr 56px 56px;
	align-items: center;
	gap: 10px;
	padding: 8px 12px;
	border-radius: var(--MI-radius);
	background: var(--MI_THEME-panel);
	border: solid 1px var(--MI_THEME-divider);
}

.rank {
	color: var(--MI_THEME-fgTransparentWeak);
	text-align: right;
}

.reaction {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.bar {
	height: 8px;
	overflow: hidden;
	border-radius: 99px;
	background: color-mix(in srgb, var(--MI_THEME-fg) 10%, transparent);
}

.barFill {
	height: 100%;
	border-radius: inherit;
	background: var(--MI_THEME-accent);
}

.count,
.percent {
	text-align: right;
	font-variant-numeric: tabular-nums;
}

.percent {
	color: var(--MI_THEME-fgTransparentWeak);
}

.more {
	display: flex;
	justify-content: center;
}

.state {
	display: grid;
	place-items: center;
	gap: 10px;
	padding: 24px 0;
	color: var(--MI_THEME-fgTransparentWeak);
}

.generatedAt {
	color: var(--MI_THEME-fgTransparentWeak);
	font-size: 82%;
}
</style>
