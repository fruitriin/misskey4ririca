<!--
SPDX-FileCopyrightText: tpp57
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div v-if="enabled" class="_gaps_m">
	<MkFolder :defaultOpen="false">
		<template #label>翻訳プロバイダ（フォーク）</template>
		<div class="_gaps_m">
			<MkInfo>使用するプロバイダを1つ選び、各プロバイダの認証情報を設定します。DeepL は上の既存設定を使用します。自動フォールバックはありません。</MkInfo>

			<MkInfo v-if="loadError" warn>{{ loadError }}</MkInfo>

			<MkSelect v-model="activeProvider" :items="providerItems">
				<template #label>使用するプロバイダ</template>
			</MkSelect>

			<div class="_gaps_s">
				<strong>Azure AI Translator（F0 対応）</strong>
				<MkInput v-model="azureApiKey" type="password">
					<template #label>API Key</template>
				</MkInput>
				<MkInput v-model="azureRegion">
					<template #label>Region</template>
					<template #caption>リージョンリソースの場合は必須（例: japaneast）。グローバルリソースでは空欄可。</template>
				</MkInput>
			</div>

			<div class="_gaps_s">
				<strong>PLaMo</strong>
				<MkInput v-model="plamoApiKey" type="password">
					<template #label>API Key</template>
				</MkInput>
				<MkSelect v-model="plamoModel" :items="plamoItems">
					<template #label>Model</template>
				</MkSelect>
			</div>

			<div class="_gaps_s">
				<strong>Gemini API</strong>
				<MkInput v-model="geminiApiKey" type="password">
					<template #label>API Key</template>
				</MkInput>
				<MkInput v-model="geminiModel">
					<template #label>Model ID</template>
					<template #caption>例: gemini-3.5-flash-lite</template>
				</MkInput>
			</div>

			<div style="display: flex; align-items: center; gap: 12px;">
				<MkButton primary :disabled="saving" @click="save">{{ saving ? '保存中...' : 'Save' }}</MkButton>
				<span v-if="saved">保存しました</span>
			</div>
		</div>
	</MkFolder>
</div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import MkButton from '@/components/MkButton.vue';
import MkFolder from '@/components/MkFolder.vue';
import MkInfo from '@/components/MkInfo.vue';
import MkInput from '@/components/MkInput.vue';
import MkSelect from '@/components/MkSelect.vue';
import { fetchInstance } from '@/instance.js';
import { forkApi } from '@/fork/api.js';
import { isForkFlagEnabled } from '@/fork/flags.js';

type TranslationProvider = 'deepl' | 'azure' | 'plamo' | 'gemini';

type TranslationConfig = {
	activeProvider: TranslationProvider;
	azureApiKey: string;
	azureRegion: string;
	plamoApiKey: string;
	plamoModel: string;
	geminiApiKey: string;
	geminiModel: string;
};

const enabled = isForkFlagEnabled('translation_providers');
const activeProvider = ref<TranslationProvider>('deepl');
const azureApiKey = ref('');
const azureRegion = ref('');
const plamoApiKey = ref('');
const plamoModel = ref('plamo-3.0-translate');
const geminiApiKey = ref('');
const geminiModel = ref('gemini-3.5-flash-lite');
const saving = ref(false);
const saved = ref(false);
const loadError = ref<string | null>(null);

const providerItems: { value: TranslationProvider; label: string }[] = [
	{ value: 'deepl', label: 'DeepL' },
	{ value: 'azure', label: 'Azure AI Translator' },
	{ value: 'plamo', label: 'PLaMo' },
	{ value: 'gemini', label: 'Gemini API' },
];

const plamoItems: { value: string; label: string }[] = [
	{ value: 'plamo-3.0-translate', label: 'plamo-3.0-translate（有料）' },
	{ value: 'plamo-3.0-translate-trial', label: 'plamo-3.0-translate-trial（トライアル）' },
];

function applyConfig(config: TranslationConfig): void {
	activeProvider.value = config.activeProvider;
	azureApiKey.value = config.azureApiKey;
	azureRegion.value = config.azureRegion;
	plamoApiKey.value = config.plamoApiKey;
	plamoModel.value = config.plamoModel;
	geminiApiKey.value = config.geminiApiKey;
	geminiModel.value = config.geminiModel;
}

async function load(): Promise<void> {
	try {
		const config = await forkApi<TranslationConfig>('admin/fork/translation');
		applyConfig(config);
	} catch (err) {
		loadError.value = err instanceof Error ? err.message : '設定の読み込みに失敗しました';
	}
}

async function save(): Promise<void> {
	if (saving.value) return;
	saving.value = true;
	saved.value = false;
	try {
		const config = await forkApi<TranslationConfig>('admin/fork/translation/update', {
			activeProvider: activeProvider.value,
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
