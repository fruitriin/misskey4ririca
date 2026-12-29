<!--
SPDX-FileCopyrightText: tpp57
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<SearchMarker path="/settings/fork-features" :label="forkText('originalFeatures')" :keywords="['fork', 'feature', 'original']" icon="ti ti-git-fork">
	<div class="_gaps_m">
		<MkFeatureBanner :icon="FORK_FEATURES_BANNER_ICON" color="#8b7dff">
			{{ forkText('featuresBanner') }}
		</MkFeatureBanner>

		<FormSection first>
			<template #label>{{ forkText('featuresSectionTitle') }}</template>
			<div class="_gaps_s">
				<MkA v-if="annualRecapEnabled" to="/settings/annual-recap" class="featureRow">
					<img :src="FORK_ANNUAL_RECAP_ICON" class="featureIcon" alt="">
					<div class="featureBody">
						<div class="featureTitle">{{ forkText('title') }}</div>
						<div class="featureDescription">{{ forkText('annualRecapDesc') }}</div>
					</div>
					<i class="ti ti-chevron-right featureChevron"></i>
				</MkA>
				<MkA v-if="reactionStatsEnabled" to="/settings/reaction-stats" class="featureRow">
					<img :src="FORK_REACTION_STATS_ICON" class="featureIcon" alt="">
					<div class="featureBody">
						<div class="featureTitle">{{ forkText('reactionStats') }}</div>
						<div class="featureDescription">{{ forkText('reactionStatsDesc') }}</div>
					</div>
					<i class="ti ti-chevron-right featureChevron"></i>
				</MkA>
				<MkInfo v-if="!annualRecapEnabled && !reactionStatsEnabled">{{ forkText('noFeatures') }}</MkInfo>
			</div>
		</FormSection>
	</div>
</SearchMarker>
</template>

<script lang="ts" setup>
import { definePage } from '@/page.js';
import MkFeatureBanner from '@/components/MkFeatureBanner.vue';
import FormSection from '@/components/form/section.vue';
import MkInfo from '@/components/MkInfo.vue';
import { isForkFlagEnabled } from '@/fork/flags.js';
import { forkText } from '@/fork/text.js';
import {
	FORK_ANNUAL_RECAP_ICON,
	FORK_FEATURES_BANNER_ICON,
	FORK_REACTION_STATS_ICON,
} from './icons.js';

const annualRecapEnabled = isForkFlagEnabled('annual_recap');
const reactionStatsEnabled = isForkFlagEnabled('reaction_stats');

definePage(() => ({
	title: forkText('originalFeatures'),
	icon: 'ti ti-git-fork',
}));
</script>

<style lang="scss" scoped>
.featureRow {
	display: flex;
	align-items: center;
	gap: 12px;
	padding: 12px 14px;
	border: solid 1px var(--MI_THEME-divider);
	border-radius: var(--MI-radius);
	background: var(--MI_THEME-panel);
	color: inherit;
	text-decoration: none;
}

.featureIcon {
	width: 44px;
	height: 44px;
	flex-shrink: 0;
}

.featureBody {
	min-width: 0;
	flex: 1;
}

.featureTitle {
	font-weight: 700;
}

.featureDescription {
	margin-top: 2px;
	color: var(--MI_THEME-fgTransparentWeak);
	font-size: 86%;
}

.featureChevron {
	color: var(--MI_THEME-fgTransparentWeak);
}
</style>
