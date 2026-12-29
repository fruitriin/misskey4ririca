<!--
SPDX-FileCopyrightText: tpp57
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div v-if="enabled" class="_gaps_m">
	<SearchMarker v-slot="slotProps" :keywords="['translation', 'translate', 'deepl', 'azure', 'plamo', 'gemini']">
		<MkFolder :defaultOpen="slotProps.isParentOfTarget">
			<template #icon><SearchIcon><i class="ti ti-language"></i></SearchIcon></template>
			<template #label><SearchLabel>翻訳プロバイダ</SearchLabel></template>
			<template v-if="form.savedState.activeProvider === 'deepl'" #suffix>DeepL</template>
			<template v-else-if="form.savedState.activeProvider === 'azure'" #suffix>Azure AI Translator</template>
			<template v-else-if="form.savedState.activeProvider === 'plamo'" #suffix>PLaMo</template>
			<template v-else-if="form.savedState.activeProvider === 'gemini'" #suffix>Gemini API</template>
			<template v-if="form.modified.value" #footer>
				<MkFormFooter :form="form"/>
			</template>

			<div class="_gaps_m">
				<MkInfo>使用する翻訳プロバイダを1つ選択し、そのプロバイダの設定だけを入力します。翻訳はユーザーがノートメニューの「翻訳」を押したときだけ実行されます。自動フォールバックはありません。</MkInfo>

				<MkInfo v-if="loadError != null" warn>{{ loadError }}</MkInfo>

				<MkRadios
					v-model="form.state.activeProvider"
					:options="providerOptions"
				>
				</MkRadios>

				<template v-if="form.state.activeProvider === 'deepl'">
					<MkInput v-model="form.state.deeplAuthKey" type="password" autocomplete="off">
						<template #prefix><i class="ti ti-key"></i></template>
						<template #label>DeepL Auth Key</template>
					</MkInput>
					<MkSwitch v-model="form.state.deeplIsPro">
						<template #label>DeepL Pro account</template>
						<template #caption>OFF の場合は DeepL API Free のエンドポイントを使用します。</template>
					</MkSwitch>
				</template>

				<template v-else-if="form.state.activeProvider === 'azure'">
					<MkInfo>Azure AI Translator の API キーとリソースのリージョンを設定します。F0 無料枠でも利用できます。</MkInfo>
					<MkInput v-model="form.state.azureApiKey" type="password" autocomplete="off">
						<template #prefix><i class="ti ti-key"></i></template>
						<template #label>API Key</template>
					</MkInput>
					<MkInput v-model="form.state.azureRegion">
						<template #prefix><i class="ti ti-map-pin"></i></template>
						<template #label>Region</template>
						<template #caption>リージョンリソースの場合は必須（例: japaneast）。グローバルリソースでは空欄可。</template>
					</MkInput>
				</template>

				<template v-else-if="form.state.activeProvider === 'plamo'">
					<MkInfo>PLaMo の API キーと翻訳モデルを設定します。トライアル版は 2027年1月31日まで利用できます。</MkInfo>
					<MkInput v-model="form.state.plamoApiKey" type="password" autocomplete="off">
						<template #prefix><i class="ti ti-key"></i></template>
						<template #label>API Key</template>
					</MkInput>
					<MkSelect v-model="form.state.plamoModel" :items="plamoItems">
						<template #label>Model</template>
					</MkSelect>
				</template>

				<template v-else-if="form.state.activeProvider === 'gemini'">
					<MkInfo>Gemini API の API キーとモデル ID を設定します。モデル ID は変更できます。</MkInfo>
					<MkInput v-model="form.state.geminiApiKey" type="password" autocomplete="off">
						<template #prefix><i class="ti ti-key"></i></template>
						<template #label>API Key</template>
					</MkInput>
					<MkInput v-model="form.state.geminiModel">
						<template #prefix><i class="ti ti-cpu"></i></template>
						<template #label>Model ID</template>
						<template #caption>例: gemini-3.5-flash-lite</template>
					</MkInput>
				</template>
			</div>
		</MkFolder>
	</SearchMarker>
</div>
</template>

<script lang="ts" setup>
import MkFolder from '@/components/MkFolder.vue';
import MkFormFooter from '@/components/MkFormFooter.vue';
import MkInfo from '@/components/MkInfo.vue';
import MkInput from '@/components/MkInput.vue';
import MkRadios from '@/components/MkRadios.vue';
import MkSelect from '@/components/MkSelect.vue';
import MkSwitch from '@/components/MkSwitch.vue';
import * as os from '@/os.js';
import { fetchInstance } from '@/instance.js';
import { useForm } from '@/composables/use-form.js';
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

type TranslationFormState = TranslationConfig;

const defaultConfig: TranslationConfig = {
	activeProvider: 'deepl',
	deeplAuthKey: '',
	deeplIsPro: false,
	azureApiKey: '',
	azureRegion: '',
	plamoApiKey: '',
	plamoModel: 'plamo-3.0-translate',
	geminiApiKey: '',
	geminiModel: 'gemini-3.5-flash-lite',
};

function errorMessage(err: unknown): string {
	if (err instanceof Error) return err.message;
	if (err != null && typeof err === 'object' && 'message' in err && typeof (err as { message: unknown }).message === 'string') {
		return (err as { message: string }).message;
	}
	return '設定の読み込みに失敗しました';
}

const enabled = isForkFlagEnabled('translation_providers');
let initialConfig: TranslationConfig = defaultConfig;
let loadError: string | null = null;

if (enabled) {
	try {
		initialConfig = await forkApi<TranslationConfig>('admin/fork/translation');
	} catch (err) {
		loadError = errorMessage(err);
	}
}

const providerOptions: { value: TranslationProvider; label: string }[] = [
	{ value: 'deepl', label: 'DeepL' },
	{ value: 'azure', label: 'Azure AI Translator' },
	{ value: 'plamo', label: 'PLaMo' },
	{ value: 'gemini', label: 'Gemini API' },
];

const plamoItems: { value: string; label: string }[] = [
	{ value: 'plamo-3.0-translate', label: 'plamo-3.0-translate（有料）' },
	{ value: 'plamo-3.0-translate-trial', label: 'plamo-3.0-translate-trial（トライアル）' },
];

const baseForm = useForm<TranslationFormState>({
	activeProvider: initialConfig.activeProvider,
	deeplAuthKey: initialConfig.deeplAuthKey,
	deeplIsPro: initialConfig.deeplIsPro,
	azureApiKey: initialConfig.azureApiKey,
	azureRegion: initialConfig.azureRegion,
	plamoApiKey: initialConfig.plamoApiKey,
	plamoModel: initialConfig.plamoModel,
	geminiApiKey: initialConfig.geminiApiKey,
	geminiModel: initialConfig.geminiModel,
}, async (state) => {
	await forkApi<TranslationConfig>('admin/fork/translation/update', {
		activeProvider: state.activeProvider,
		deeplAuthKey: state.deeplAuthKey,
		deeplIsPro: state.deeplIsPro,
		azureApiKey: state.azureApiKey,
		azureRegion: state.azureRegion,
		plamoApiKey: state.plamoApiKey,
		plamoModel: state.plamoModel,
		geminiApiKey: state.geminiApiKey,
		geminiModel: state.geminiModel,
	});
	await fetchInstance(true);
});

const form = {
	...baseForm,
	async save() {
		try {
			await baseForm.save();
		} catch (err) {
			await os.alert({
				type: 'error',
				text: errorMessage(err),
			});
		}
	},
};
</script>
