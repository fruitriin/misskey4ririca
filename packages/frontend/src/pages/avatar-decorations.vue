<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<PageWithHeader v-model:tab="tab" :actions="headerActions" :tabs="headerTabs">
	<div class="_spacer" style="--MI_SPACER-w: 900px;">
		<div class="_gaps">
			<template v-if="tab === 'local'">
				<MkInput v-model="query" :debounce="true" type="search" autocapitalize="off">
					<template #prefix><i class="ti ti-search"></i></template>
					<template #label>{{ forkText('avatarDecorationSearchLocal') }}</template>
				</MkInput>

				<div v-if="filteredDecorations.length === 0" class="empty">{{ forkText('avatarDecorationEmpty') }}</div>
				<template v-else>
					<MkFoldableSection v-for="category in Object.keys(groupedDecorations)" :key="category" :expanded="true">
						<template #header>{{ category || i18n.ts.other }}</template>
						<div :class="$style.decorations">
							<div
								v-for="avatarDecoration in groupedDecorations[category]"
								:key="avatarDecoration.id"
								v-panel
								:class="$style.decoration"
								@click="edit(avatarDecoration)"
							>
								<div :class="$style.decorationName"><MkCondensedLine :minScale="0.5">{{ avatarDecoration.name }}</MkCondensedLine></div>
								<MkAvatar style="width: 60px; height: 60px;" :user="$i" :decorations="[{ url: avatarDecoration.url }]" forceShowDecoration/>
							</div>
						</div>
					</MkFoldableSection>
				</template>
			</template>

			<ForkAvatarDecorationImport v-else-if="showImportTabs" @imported="load"/>
		</div>
	</div>
</PageWithHeader>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue';
import * as Misskey from 'misskey-js';
import { ensureSignin } from '@/i.js';
import * as os from '@/os.js';
import { misskeyApi } from '@/utility/misskey-api.js';
import { i18n } from '@/i18n.js';
import { definePage } from '@/page.js';
import MkInput from '@/components/MkInput.vue';
import MkFoldableSection from '@/components/MkFoldableSection.vue';
import { groupAvatarDecorations } from '@/utility/group-avatar-decorations.js';
import ForkAvatarDecorationImport from '@/fork/avatar-decoration-import/panel.vue';
import { isForkFlagEnabled } from '@/fork/flags.js';
import { forkText } from '@/fork/text.js';

const $i = ensureSignin();
const showImportTabs = isForkFlagEnabled('avatar_decoration_import') && $i.isAdmin === true;
const tab = ref<'local' | 'remote'>('local');
const query = ref('');

const avatarDecorations = ref<Misskey.entities.AdminAvatarDecorationsListResponse>([]);
const filteredDecorations = computed(() => {
	const q = query.value.trim().toLowerCase();
	if (q === '') return avatarDecorations.value;
	return avatarDecorations.value.filter(decoration =>
		decoration.name.toLowerCase().includes(q)
		|| (decoration.description ?? '').toLowerCase().includes(q)
		|| (decoration.category ?? '').toLowerCase().includes(q),
	);
});
const groupedDecorations = computed(() => groupAvatarDecorations(filteredDecorations.value));

function load() {
	misskeyApi('admin/avatar-decorations/list').then(_avatarDecorations => {
		avatarDecorations.value = _avatarDecorations;
	});
}

load();

async function add(ev: PointerEvent) {
	const { dispose } = await os.popupAsyncWithDialog(import('./avatar-decoration-edit-dialog.vue').then(x => x.default), {
		categories: Object.keys(groupedDecorations.value),
	}, {
		done: result => {
			if (result.created) {
				avatarDecorations.value.unshift(result.created);
			}
		},
		closed: () => dispose(),
	});
}

async function edit(avatarDecoration: Misskey.entities.AdminAvatarDecorationsListResponse[number]) {
	const { dispose } = await os.popupAsyncWithDialog(import('./avatar-decoration-edit-dialog.vue').then(x => x.default), {
		avatarDecoration: avatarDecoration,
		categories: Object.keys(groupedDecorations.value),
	}, {
		done: result => {
			if (result.updated) {
				const index = avatarDecorations.value.findIndex(x => x.id === avatarDecoration.id);
				avatarDecorations.value[index] = {
					...avatarDecorations.value[index],
					...result.updated,
				};
			} else if (result.deleted) {
				avatarDecorations.value = avatarDecorations.value.filter(x => x.id !== avatarDecoration.id);
			}
		},
		closed: () => dispose(),
	});
}

const headerActions = computed(() => tab.value === 'local' ? [{
	asFullButton: true,
	icon: 'ti ti-plus',
	text: i18n.ts.add,
	handler: add,
}] : []);

const headerTabs = computed(() => showImportTabs ? [{
	key: 'local',
	title: i18n.ts.local,
}, {
	key: 'remote',
	title: i18n.ts.remote,
}] : []);

definePage(() => ({
	title: i18n.ts.avatarDecorations,
	icon: 'ti ti-sparkles',
}));
</script>

<style lang="scss" module>
.decorations {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
	grid-gap: 12px;
}

.decoration {
	cursor: pointer;
	padding: 16px 16px 28px 16px;
	border-radius: 8px;
	text-align: center;
	font-size: 90%;
	overflow: clip;
	contain: content;
}

.decorationName {
	position: relative;
	z-index: 10;
	font-weight: bold;
	margin-bottom: 20px;
}
</style>

<style lang="scss" scoped>
.empty {
	padding: 24px 0;
	text-align: center;
	color: var(--MI_THEME-fgTransparentWeak);
}
</style>
