<!--
SPDX-FileCopyrightText: tpp57
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div v-if="visible" :class="$style.root">
	<i class="ti ti-gift" :class="$style.icon"></i>
	<div :class="$style.body">
		<div :class="$style.title">{{ forkText('bannerTitle') }}</div>
		<div :class="$style.description">{{ forkText('bannerDescription') }}</div>
	</div>
	<MkA :class="$style.open" to="/settings/annual-recap">{{ forkText('bannerOpen') }}</MkA>
	<button class="_button" :class="$style.close" :aria-label="forkText('close')" @click="dismiss">
		<i class="ti ti-x"></i>
	</button>
</div>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { forkApi } from '@/fork/api.js';
import { isForkFlagEnabled } from '@/fork/flags.js';
import { forkText } from '@/fork/i18n.js';
import type { AnnualRecapResponse } from './types.js';

const props = defineProps<{
	accountId: string;
}>();

type StatusCache = {
	available: boolean;
	year: number | null;
	validUntil: string;
};

const enabled = isForkFlagEnabled('annual_recap');
const available = ref(false);
const year = ref<number | null>(null);
const dismissed = ref(false);
let timer: number | null = null;
let disposed = false;

const statusCacheKey = computed(() => `forkAnnualRecapStatus:${props.accountId}`);

function hiddenKey(y: number): string {
	return `forkAnnualRecapHidden:${props.accountId}:${y}`;
}

function readCache(): StatusCache | null {
	try {
		const raw = window.localStorage.getItem(statusCacheKey.value);
		if (raw == null) return null;
		const cache = JSON.parse(raw) as Partial<StatusCache>;
		if (cache == null || typeof cache.available !== 'boolean' || typeof cache.validUntil !== 'string') return null;
		if (!Number.isFinite(Date.parse(cache.validUntil))) return null;
		return {
			available: cache.available,
			year: typeof cache.year === 'number' ? cache.year : null,
			validUntil: cache.validUntil,
		};
	} catch {
		return null;
	}
}

function apply(cache: StatusCache): void {
	available.value = cache.available;
	year.value = cache.year;
	dismissed.value = cache.year != null && window.localStorage.getItem(hiddenKey(cache.year)) === 'true';
}

function scheduleRefresh(validUntil: string): void {
	if (disposed) return;
	if (timer != null) window.clearTimeout(timer);
	const delay = Math.max(60 * 1000, Date.parse(validUntil) - Date.now() + 1000);
	timer = window.setTimeout(() => void fetchStatus(), Math.min(delay, 24 * 60 * 60 * 1000));
}

async function fetchStatus(): Promise<void> {
	if (disposed || !enabled) return;
	try {
		const res = await forkApi<AnnualRecapResponse>('i/fork/annual-recap', { statusOnly: true });
		const cache: StatusCache = { available: res.available, year: res.year, validUntil: res.validUntil };
		window.localStorage.setItem(statusCacheKey.value, JSON.stringify(cache));
		apply(cache);
		scheduleRefresh(cache.validUntil);
	} catch {
		available.value = false;
	}
}

const visible = computed(() => enabled && available.value && year.value != null && !dismissed.value);

function dismiss(): void {
	if (year.value == null) return;
	dismissed.value = true;
	window.localStorage.setItem(hiddenKey(year.value), 'true');
}

onMounted(() => {
	if (!enabled) return;
	const cache = readCache();
	if (cache != null && Date.parse(cache.validUntil) > Date.now()) {
		apply(cache);
		scheduleRefresh(cache.validUntil);
	} else {
		void fetchStatus();
	}
});

onBeforeUnmount(() => {
	disposed = true;
	if (timer != null) window.clearTimeout(timer);
});
</script>

<style lang="scss" module>
.root {
	display: flex;
	align-items: center;
	gap: 12px;
	margin-bottom: var(--MI-margin);
	padding: 14px 16px;
	background: linear-gradient(120deg, var(--MI_THEME-accentedBg), color-mix(in srgb, var(--MI_THEME-accent) 18%, var(--MI_THEME-panel)));
	border: solid 1px var(--MI_THEME-divider);
	border-radius: var(--MI-radius);
}

.icon {
	color: var(--MI_THEME-accent);
	font-size: 180%;
}

.body {
	min-width: 0;
	flex: 1;
}

.title {
	font-weight: bold;
}

.description {
	margin-top: 2px;
	color: color-mix(in srgb, var(--MI_THEME-fg) 70%, transparent);
	font-size: 86%;
}

.open {
	flex-shrink: 0;
	padding: 7px 13px;
	color: var(--MI_THEME-fgOnAccent);
	font-weight: bold;
	background: var(--MI_THEME-accent);
	border-radius: var(--MI-radius);
	text-decoration: none;
}

.close {
	flex-shrink: 0;
	padding: 6px;
	color: var(--MI_THEME-fgTransparentWeak);
}
</style>
