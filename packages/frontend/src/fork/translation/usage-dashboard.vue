<!--
SPDX-FileCopyrightText: tpp57
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div v-if="enabled">
	<MkLoading v-if="fetching"/>
	<div v-show="!fetching" :class="$style.root">
		<div :class="$style.summary">
			<div class="item _panel">
				<div class="icon"><i class="ti ti-language"></i></div>
				<div class="body">
					<div class="value">{{ (usage?.total.requests ?? 0).toLocaleString() }}</div>
					<div class="label">Requests</div>
				</div>
			</div>
			<div class="item _panel">
				<div class="icon"><i class="ti ti-pencil"></i></div>
				<div class="body">
					<div class="value">{{ (usage?.total.characters ?? 0).toLocaleString() }}</div>
					<div class="label">Characters</div>
				</div>
			</div>
		</div>
		<div :class="$style.chart" class="_panel">
			<canvas ref="chartEl"></canvas>
		</div>
	</div>
</div>
</template>

<script lang="ts" setup>
import { onMounted, onUnmounted, ref, useTemplateRef } from 'vue';
import { Chart } from 'chart.js';
import { forkApi } from '@/fork/api.js';
import { isForkFlagEnabled } from '@/fork/flags.js';
import { useChartTooltip } from '@/composables/use-chart-tooltip.js';
import { initChart } from '@/utility/init-chart.js';
import MkLoading from '@/components/global/MkLoading.vue';

initChart();

type TranslationUsageCount = { requests: number; characters: number };
type TranslationUsageDay = TranslationUsageCount & {
	date: string;
	providers: Record<string, TranslationUsageCount>;
};
type TranslationUsageResponse = {
	days: TranslationUsageDay[];
	total: TranslationUsageCount;
	providers: (TranslationUsageCount & { provider: string })[];
};

const enabled = isForkFlagEnabled('translation_providers');
const fetching = ref(true);
const usage = ref<TranslationUsageResponse | null>(null);
const chartEl = useTemplateRef('chartEl');
let chartInstance: Chart | null = null;
let disposed = false;

const { handler: externalTooltipHandler } = useChartTooltip();

function renderChart(data: TranslationUsageResponse): void {
	if (chartEl.value == null) return;
	chartInstance?.destroy();
	chartInstance = new Chart(chartEl.value, {
		type: 'bar',
		data: {
			labels: data.days.map(day => day.date.slice(5)),
			datasets: [{
				label: 'Characters',
				data: data.days.map(day => day.characters),
				borderWidth: 0,
				borderRadius: 4,
				backgroundColor: '#4fc3ff',
				barPercentage: 0.7,
				categoryPercentage: 0.7,
			}],
		},
		options: {
			aspectRatio: 2.5,
			layout: {
				padding: {
					left: 0,
					right: 8,
					top: 0,
					bottom: 0,
				},
			},
			scales: {
				x: {
					grid: {
						display: false,
					},
					ticks: {
						maxRotation: 0,
						autoSkipPadding: 8,
					},
				},
				y: {
					beginAtZero: true,
					suggestedMax: 10,
					grid: {
						display: true,
					},
					ticks: {
						precision: 0,
					},
				},
			},
			interaction: {
				intersect: false,
				mode: 'index',
			},
			plugins: {
				legend: {
					display: false,
				},
				tooltip: {
					enabled: false,
					mode: 'index',
					animation: {
						duration: 0,
					},
					external: externalTooltipHandler,
					callbacks: {
						label: (context) => {
							const day = data.days[context.dataIndex];
							return `${(context.parsed.y ?? 0).toLocaleString()} chars / ${(day?.requests ?? 0).toLocaleString()} requests`;
						},
					},
				},
			},
		},
	});
}

onMounted(async () => {
	if (!enabled) {
		fetching.value = false;
		return;
	}
	try {
		const res = await forkApi<TranslationUsageResponse>('admin/fork/translation/usage');
		if (disposed) return;
		usage.value = res;
		renderChart(res);
	} catch {
		if (!disposed) usage.value = null;
	} finally {
		if (!disposed) fetching.value = false;
	}
});

onUnmounted(() => {
	disposed = true;
	chartInstance?.destroy();
});
</script>

<style lang="scss" module>
.root {
	display: grid;
	gap: 12px;
}

.summary {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
	gap: 12px;

	&:global {
		> .item {
			display: flex;
			box-sizing: border-box;
			padding: 12px;

			> .icon {
				display: grid;
				place-items: center;
				height: 100%;
				aspect-ratio: 1;
				margin-right: 12px;
				background: #4fc3ff26;
				color: #4fc3ff;
				border-radius: 10px;
			}

			> .body {
				padding: 2px 0;

				> .value {
					font-size: 1.2em;
					font-weight: bold;
					font-variant-numeric: tabular-nums;
				}

				> .label {
					font-size: 0.8em;
					opacity: 0.5;
				}
			}
		}
	}
}

.chart {
	padding: 20px;
}
</style>
