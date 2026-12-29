<!--
SPDX-FileCopyrightText: tpp57
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div v-if="enabled" class="_gaps_m">
	<SearchMarker v-slot="slotProps">
		<MkFolder :defaultOpen="slotProps.isParentOfTarget">
			<template #label><SearchLabel>翻訳プロバイダ</SearchLabel></template>

			<div class="_gaps_m">
				<MkInfo>使用する翻訳プロバイダを1つ選択し、そのプロバイダの設定だけを入力します。翻訳はユーザーがノートメニューの「翻訳」を押したときだけ実行されます。自動フォールバックはありません。</MkInfo>

				<MkInfo v-if="loadError" warn>{{ loadError }}</MkInfo>

				<SearchMarker>
					<div class="providerField">
						<div class="providerLabel"><SearchLabel>使用するプロバイダ</SearchLabel></div>
						<div class="providerTabs" role="tablist" aria-label="翻訳プロバイダ">
							<button
								v-for="provider in providerItems"
								:key="provider.value"
								type="button"
								role="tab"
								class="_button providerTab"
								:class="{ active: activeProvider === provider.value }"
								:aria-selected="activeProvider === provider.value"
								@click="activeProvider = provider.value"
							>
								<i :class="provider.icon"></i>
								<span>{{ provider.label }}</span>
							</button>
						</div>
					</div>
				</SearchMarker>

				<template v-if="activeProvider === 'deepl'">
					<SearchMarker>
						<MkInput v-model="deeplAuthKey" type="password">
							<template #prefix><i class="ti ti-key"></i></template>
							<template #label><SearchLabel>DeepL Auth Key</SearchLabel></template>
						</MkInput>
					</SearchMarker>
					<SearchMarker>
						<MkSwitch v-model="deeplIsPro">
							<template #label><SearchLabel>DeepL Pro account</SearchLabel></template>
							<template #caption>OFF の場合は DeepL API Free のエンドポイントを使用します。</template>
						</MkSwitch>
					</SearchMarker>
				</template>

				<template v-else-if="activeProvider === 'azure'">
					<MkInfo>Azure AI Translator の API キーとリソースのリージョンを設定します。F0 無料枠でも利用できます。</MkInfo>
					<MkInput v-model="azureApiKey" type="password">
						<template #prefix><i class="ti ti-key"></i></template>
						<template #label>API Key</template>
					</MkInput>
					<MkInput v-model="azureRegion">
						<template #label>Region</template>
						<template #caption>リージョンリソースの場合は必須（例: japaneast）。グローバルリソースでは空欄可。</template>
					</MkInput>
				</template>

				<template v-else-if="activeProvider === 'plamo'">
					<MkInfo>PLaMo の API キーと翻訳モデルを設定します。トライアル版は 2027年1月31日まで利用できます。</MkInfo>
					<MkInput v-model="plamoApiKey" type="password">
						<template #prefix><i class="ti ti-key"></i></template>
						<template #label>API Key</template>
					</MkInput>
					<MkSelect v-model="plamoModel" :items="plamoItems">
						<template #label>Model</template>
					</MkSelect>
				</template>

				<template v-else-if="activeProvider === 'gemini'">
					<MkInfo>Gemini API の API キーとモデル ID を設定します。モデル ID は変更できます。</MkInfo>
					<MkInput v-model="geminiApiKey" type="password">
						<template #prefix><i class="ti ti-key"></i></template>
						<template #label>API Key</template>
					</MkInput>
					<MkInput v-model="geminiModel">
						<template #label>Model ID</template>
						<template #caption>例: gemini-3.5-flash-lite</template>
					</MkInput>
				</template>

				<div class="saveRow">
					<MkButton primary :disabled="saving" @click="save">{{ saving ? '保存中...' : 'Save' }}</MkButton>
					<span v-if="saved">保存しました</span>
				</div>
			</div>
		</MkFolder>
	</SearchMarker>
</div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import MkButton from '@/components/MkButton.vue';
import MkFolder from '@/components/MkFolder.vue';
import MkInfo from '@/components/MkInfo.vue';
import MkInput from '@/components/MkInput.vue';
import MkSelect from '@/components/MkSelect.vue';
import MkSwitch from '@/components/MkSwitch.vue';
import { fetchInstance } from '@/instance.js';
import { forkApi } from '@/fork/api.js';
import { isForkFlagEnabled } from '@/fork/flags.js';

type TranslationProvider = 'deepl' | 'azure' | 'plamo' | 'gemini';

type TranslationConfig = {
	activeProvider: TranslationProvider;
	deeplAuthKey: string;
	deeplIsPro: boolean;
	azureApiKey: string;
	azureRegion: string;
	plamoApiKey: string;
	plamoModel: string;
	geminiApiKey: string;
	geminiModel: string;
};

const enabled = isForkFlagEnabled('translation_providers');
const activeProvider = ref<TranslationProvider>('deepl');
const deeplAuthKey = ref('');
const deeplIsPro = ref(false);
const azureApiKey = ref('');
const azureRegion = ref('');
const plamoApiKey = ref('');
const plamoModel = ref('plamo-3.0-translate');
const geminiApiKey = ref('');
const geminiModel = ref('gemini-3.5-flash-lite');
const saving = ref(false);
const saved = ref(false);
const loadError = ref<string | null>(null);

const providerItems: { value: TranslationProvider; label: string; icon: string }[] = [
	{ value: 'deepl', label: 'DeepL', icon: 'ti ti-language' },
	{ value: 'azure', label: 'Azure AI Translator', icon: 'ti ti-cloud' },
	{ value: 'plamo', label: 'PLaMo', icon: 'ti ti-robot' },
	{ value: 'gemini', label: 'Gemini API', icon: 'ti ti-sparkles' },
];

const plamoItems: { value: string; label: string }[] = [
	{ value: 'plamo-3.0-translate', label: 'plamo-3.0-translate（有料）' },
	{ value: 'plamo-3.0-translate-trial', label: 'plamo-3.0-translate-trial（トライアル）' },
];

function applyConfig(config: TranslationConfig): void {
	activeProvider.value = config.activeProvider;
	deeplAuthKey.value = config.deeplAuthKey;
	deeplIsPro.value = config.deeplIsPro;
	azureApiKey.value = config.azureApiKey;
	azureRegion.value = config.azureRegion;
	plamoApiKey.value = config.plamoApiKey;
	plamoModel.value = config.plamoModel;
	geminiApiKey.value = config.geminiApiKey;
	geminiModel.value = config.geminiModel;
}

async function load(): Promise<void> {
	try {
		applyConfig(await forkApi<TranslationConfig>('admin/fork/translation'));
	} catch (err) {
		loadError.value = err instanceof Error ? err.message : '設定の読み込みに失敗しました';
	}
}

async function save(): Promise<void> {
	if (saving.value) return;
	saving.value = true;
	saved.value = false;
	loadError.value = null;
	try {
		const config = await forkApi<TranslationConfig>('admin/fork/translation/update', {
			activeProvider: activeProvider.value,
			deeplAuthKey: deeplAuthKey.value,
			deeplIsPro: deeplIsPro.value,
			azureApiKey: azureApiKey.value,
			azureRegion: azureRegion.value,
			plamoApiKey: plamoApiKey.value,
			plamoModel: plamoModel.value,
			geminiApiKey: geminiApiKey.value,
			geminiModel: geminiModel.value,
		});
		applyConfig(config);
		await fetchInstance(true);
		saved.value = true;
	} catch (err) {
		loadError.value = err instanceof Error ? err.message : '保存に失敗しました';
	} finally {
		saving.value = false;
	}
}

onMounted(() => {
	if (!enabled) return;
	void load();
});
</script>

<style lang="scss" scoped>
.providerField {
	display: grid;
	gap: 8px;
}

.providerLabel {
	font-weight: 700;
}

.providerTabs {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}

.providerTab {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	padding: 8px 14px;
	border: solid 1px var(--MI_THEME-divider);
	border-radius: var(--MI-radius);
	background: var(--MI_THEME-panel);
	font-weight: 600;
}

.providerTab.active {
	border-color: var(--MI_THEME-accent);
	background: color-mix(in srgb, var(--MI_THEME-accent) 12%, var(--MI_THEME-panel));
	color: var(--MI_THEME-accent);
}

.saveRow {
	display: flex;
	align-items: center;
	gap: 12px;
}
</style>
