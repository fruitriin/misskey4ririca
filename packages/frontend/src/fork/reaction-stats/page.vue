<!--
SPDX-FileCopyrightText: tpp57
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div class="_gaps_m">
	<div class="tabs" role="tablist">
		<button
			type="button"
			role="tab"
			class="_button tab"
			:class="{ active: scope === 'user' }"
			:aria-selected="scope === 'user'"
			@click="setScope('user')"
		>
			<i class="ti ti-user"></i>
			<span>{{ forkText('userReactionsScope') }}</span>
		</button>
		<button
			type="button"
			role="tab"
			class="_button tab"
			:class="{ active: scope === 'site' }"
			:aria-selected="scope === 'site'"
			@click="setScope('site')"
		>
			<i class="ti ti-world"></i>
			<span>{{ forkText('siteReactionsScope') }}</span>
		</button>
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
				<strong>{{ totalCount.toLocaleString() }}</strong>
			</div>
			<div class="summaryItem">
				<span>{{ forkText('reactionUnique') }}</span>
				<strong>{{ uniqueCount.toLocaleString() }}</strong>
			</div>
		</div>

		<div v-if="items.length === 0" class="state">{{ forkText('noData') }}</div>
		<div v-else class="list">
			<div v-for="item in items" :key="item.reaction" class="row">
				<div class="rank">{{ item.rank }}</div>
				<div class="main">
					<div class="rowTop">
						<div class="reaction" :title="item.reaction">
							<MkReactionIcon :reaction="item.reaction" :withTooltip="true" />
						</div>
						<div class="metrics">
							<span class="count">{{ item.count.toLocaleString() }}</span>
							<span class="percent">{{ item.percentage }}%</span>
						</div>
					</div>
					<div class="bar">
						<div class="barFill" :style="{ width: `${Math.min(100, item.percentage)}%` }"></div>
					</div>
				</div>
			</div>
		</div>

		<div v-if="items.length > 0 && items.length < uniqueCount" class="more">
			<MkButton :disabled="loadingMore" @click="loadMore">
				{{ loadingMore ? forkText('loading') : forkText('loadMore') }}
			</MkButton>
		</div>
		<div v-if="generatedAt != null" class="generatedAt">{{ new Date(generatedAt).toLocaleString() }}</div>
	</template>
</div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import MkButton from '@/components/MkButton.vue';
import MkInfo from '@/components/MkInfo.vue';
import MkReactionIcon from '@/components/MkReactionIcon.vue';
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
	gap: 10px;
	flex-wrap: wrap;
}

.tab {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	padding: 10px 16px;
	border-radius: var(--MI-radius);
	border: solid 1px var(--MI_THEME-divider);
	background: var(--MI_THEME-panel);
	font-weight: 600;
}

.tab.active {
	border-color: var(--MI_THEME-accent);
	background: color-mix(in srgb, var(--MI_THEME-accent) 12%, var(--MI_THEME-panel));
	color: var(--MI_THEME-accent);
	font-weight: 700;
}

.summary {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
	gap: 12px;
}

.summaryItem {
	display: grid;
	gap: 6px;
	padding: 16px 18px;
	border-radius: var(--MI-radius);
	background: var(--MI_THEME-panel);
	border: solid 1px var(--MI_THEME-divider);

	span {
		color: var(--MI_THEME-fgTransparentWeak);
		font-size: 88%;
	}

	strong {
		font-size: 150%;
		line-height: 1.2;
		font-variant-numeric: tabular-nums;
	}
}

.list {
	display: grid;
	gap: 8px;
}

.row {
	display: grid;
	grid-template-columns: 32px minmax(0, 1fr);
	align-items: center;
	gap: 12px;
	padding: 12px 16px;
	border-radius: var(--MI-radius);
	background: var(--MI_THEME-panel);
	border: solid 1px var(--MI_THEME-divider);
}

.rank {
	color: var(--MI_THEME-fgTransparentWeak);
	font-size: 88%;
	text-align: right;
	font-variant-numeric: tabular-nums;
}

.main {
	min-width: 0;
	display: grid;
	gap: 8px;
}

.rowTop {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: 12px;
}

.reaction {
	min-width: 0;
	display: flex;
	align-items: center;
	gap: 6px;
	font-size: 1.15em;
	font-weight: 600;
}

.reaction :deep(img) {
	height: 1.5em;
	width: auto;
}

.reaction :deep(span) {
	font-size: 1.15em;
}

.metrics {
	display: flex;
	align-items: baseline;
	gap: 10px;
	flex-shrink: 0;
	font-variant-numeric: tabular-nums;
}

.count {
	font-weight: 700;
}

.percent {
	min-width: 44px;
	text-align: right;
	color: var(--MI_THEME-fgTransparentWeak);
	font-size: 90%;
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

.more {
	display: flex;
	justify-content: center;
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
	font-size: 82%;
	text-align: right;
}
</style>
