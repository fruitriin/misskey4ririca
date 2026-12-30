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
					<MkInfo>PLaMo の API キーと翻訳モデルを設定します。トライアル版は 2027年1月31日まで利用できます。API キーを入力して「モデル一覧を取得」を押すと、現在利用できるモデルを選択できます（1時間キャッシュ）。</MkInfo>
					<MkInput v-model="form.state.plamoApiKey" type="password" autocomplete="off">
						<template #prefix><i class="ti ti-key"></i></template>
						<template #label>API Key</template>
					</MkInput>
					<MkSelect v-if="plamoModelItems.length > 0" v-model="form.state.plamoModel" :items="plamoModelItems">
						<template #label>Model</template>
					</MkSelect>
					<MkInput v-else v-model="form.state.plamoModel">
						<template #prefix><i class="ti ti-cpu"></i></template>
						<template #label>Model ID</template>
					</MkInput>
					<div class="modelTools">
						<MkButton small :disabled="modelStates.plamo.loading || form.state.plamoApiKey.trim() === ''" @click="loadModels('plamo')">
							{{ modelStates.plamo.loading ? '取得中...' : 'モデル一覧を取得' }}
						</MkButton>
						<span v-if="modelStates.plamo.error" class="modelError">{{ modelStates.plamo.error }}</span>
						<span v-else-if="modelStates.plamo.loaded" class="modelCaption">{{ modelStates.plamo.cached ? 'キャッシュから取得しました（1時間保持）' : '取得しました（1時間キャッシュ）' }}</span>
					</div>
				</template>

				<template v-else-if="form.state.activeProvider === 'gemini'">
					<MkInfo>Gemini API の API キーとモデル ID を設定します。API キーを入力して「モデル一覧を取得」を押すと、現在利用できるモデルを選択できます（1時間キャッシュ）。</MkInfo>
					<MkInput v-model="form.state.geminiApiKey" type="password" autocomplete="off">
						<template #prefix><i class="ti ti-key"></i></template>
						<template #label>API Key</template>
					</MkInput>
					<MkSelect v-if="geminiModelItems.length > 0" v-model="form.state.geminiModel" :items="geminiModelItems">
						<template #label>Model</template>
					</MkSelect>
					<MkInput v-else v-model="form.state.geminiModel">
						<template #prefix><i class="ti ti-cpu"></i></template>
						<template #label>Model ID</template>
						<template #caption>例: gemini-3.5-flash-lite</template>
					</MkInput>
					<div class="modelTools">
						<MkButton small :disabled="modelStates.gemini.loading || form.state.geminiApiKey.trim() === ''" @click="loadModels('gemini')">
							{{ modelStates.gemini.loading ? '取得中...' : 'モデル一覧を取得' }}
						</MkButton>
						<span v-if="modelStates.gemini.error" class="modelError">{{ modelStates.gemini.error }}</span>
						<span v-else-if="modelStates.gemini.loaded" class="modelCaption">{{ modelStates.gemini.cached ? 'キャッシュから取得しました（1時間保持）' : '取得しました（1時間キャッシュ）' }}</span>
					</div>
				</template>
			</div>
		</MkFolder>
	</SearchMarker>

	<SearchMarker v-slot="slotProps" :keywords="['translation', 'usage', 'chart', 'statistics']">
		<MkFolder :defaultOpen="slotProps.isParentOfTarget">
			<template #icon><SearchIcon><i class="ti ti-chart-bar"></i></SearchIcon></template>
			<template #label><SearchLabel>翻訳の使用量</SearchLabel></template>
			<template #suffix>直近{{ usage?.days.length ?? 7 }}日</template>
			<div class="_gaps_m">
				<MkInfo v-if="usageError != null" warn>{{ usageError }}</MkInfo>
				<div class="usageToolbar">
					<span class="usageHint">日別の翻訳文字数と回数を表示します（JST・直近7日）。</span>
					<MkButton small :disabled="usageLoading" @click="loadUsage">{{ usageLoading ? '読み込み中...' : '更新' }}</MkButton>
				</div>
				<div v-if="usageLoading && usage == null" class="usageState"><MkLoading/></div>
				<template v-else-if="usage != null">
					<div class="usageSummary">
						<div class="usageSummaryItem"><span>合計回数</span><strong>{{ usage.total.requests.toLocaleString() }}</strong></div>
						<div class="usageSummaryItem"><span>合計文字数</span><strong>{{ usage.total.characters.toLocaleString() }}</strong></div>
					</div>
					<div class="usageChart" role="img" aria-label="日別の翻訳使用量">
						<div v-for="day in usage.days" :key="day.date" class="usageDay">
							<div class="usageDayValue">{{ day.characters.toLocaleString() }}</div>
							<div class="usageBarTrack">
								<div class="usageBarFill" :style="{ height: usageBarHeight(day.characters) }"></div>
							</div>
							<div class="usageDayLabel">{{ day.date.slice(5) }}</div>
							<div class="usageDaySub">{{ day.requests }}回</div>
						</div>
					</div>
					<div v-if="usageVisibleProviders.length > 0" class="usageProviders">
						<div v-for="p in usageVisibleProviders" :key="p.provider" class="usageProviderRow">
							<span>{{ providerLabel(p.provider) }}</span>
							<span>{{ p.requests.toLocaleString() }}回 / {{ p.characters.toLocaleString() }}文字</span>
						</div>
					</div>
					<div v-else class="usageState">まだ翻訳の使用履歴はありません。</div>
				</template>
			</div>
		</MkFolder>
	</SearchMarker>
</div>
</template>

<script lang="ts" setup>
import { computed, reactive, ref, watch } from 'vue';
import MkButton from '@/components/MkButton.vue';
import MkFolder from '@/components/MkFolder.vue';
import MkFormFooter from '@/components/MkFormFooter.vue';
import MkInfo from '@/components/MkInfo.vue';
import MkInput from '@/components/MkInput.vue';
import MkRadios from '@/components/MkRadios.vue';
import MkSelect from '@/components/MkSelect.vue';
import MkSwitch from '@/components/MkSwitch.vue';
import MkLoading from '@/components/global/MkLoading.vue';
import * as os from '@/os.js';
import { fetchInstance } from '@/instance.js';
import { useForm } from '@/composables/use-form.js';
import { forkApi } from '@/fork/api.js';
import { isForkFlagEnabled } from '@/fork/flags.js';

type TranslationProvider = 'deepl' | 'azure' | 'plamo' | 'gemini';
type ModelProvider = 'plamo' | 'gemini';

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

type ModelOption = { id: string; label: string };
type ModelListState = {
	loading: boolean;
	error: string | null;
	models: ModelOption[];
	cached: boolean;
	loaded: boolean;
};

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

const defaultPlamoModels: ModelOption[] = [
	{ id: 'plamo-3.0-translate', label: 'plamo-3.0-translate（有料）' },
	{ id: 'plamo-3.0-translate-trial', label: 'plamo-3.0-translate-trial（トライアル）' },
];

function errorMessage(err: unknown, fallback = '設定の読み込みに失敗しました'): string {
	if (err instanceof Error) return err.message;
	if (err != null && typeof err === 'object' && 'message' in err && typeof (err as { message: unknown }).message === 'string') {
		return (err as { message: string }).message;
	}
	return fallback;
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

const modelStates = reactive<Record<ModelProvider, ModelListState>>({
	plamo: { loading: false, error: null, models: defaultPlamoModels, cached: false, loaded: false },
	gemini: { loading: false, error: null, models: [], cached: false, loaded: false },
});

const usage = ref<TranslationUsageResponse | null>(null);
const usageLoading = ref(false);
const usageError = ref<string | null>(null);

const usageMaxCharacters = computed(() => Math.max(1, ...(usage.value?.days.map(day => day.characters) ?? [0])));
const usageVisibleProviders = computed(() => usage.value?.providers.filter(provider => provider.requests > 0) ?? []);

function usageBarHeight(characters: number): string {
	if (characters <= 0) return '0%';
	return `${Math.max(4, Math.round((characters / usageMaxCharacters.value) * 100))}%`;
}

function providerLabel(provider: string): string {
	switch (provider) {
		case 'deepl': return 'DeepL';
		case 'azure': return 'Azure AI Translator';
		case 'plamo': return 'PLaMo';
		case 'gemini': return 'Gemini API';
		default: return provider;
	}
}

async function loadUsage(): Promise<void> {
	if (!enabled || usageLoading.value) return;
	usageLoading.value = true;
	usageError.value = null;
	try {
		usage.value = await forkApi<TranslationUsageResponse>('admin/fork/translation/usage');
	} catch (err) {
		usageError.value = errorMessage(err, '使用量の取得に失敗しました');
	} finally {
		usageLoading.value = false;
	}
}

function getApiKey(provider: ModelProvider): string {
	return provider === 'plamo' ? form.state.plamoApiKey.trim() : form.state.geminiApiKey.trim();
}

function toModelItems(models: ModelOption[], current: string): { value: string; label: string }[] {
	const items = models.map(model => ({ value: model.id, label: model.label }));
	if (current !== '' && !items.some(item => item.value === current)) {
		items.unshift({ value: current, label: current });
	}
	return items;
}

const plamoModelItems = computed(() => toModelItems(modelStates.plamo.models, form.state.plamoModel));
const geminiModelItems = computed(() => toModelItems(modelStates.gemini.models, form.state.geminiModel));

async function loadModels(provider: ModelProvider, refresh = false): Promise<void> {
	const state = modelStates[provider];
	if (state.loading) return;
	const apiKey = getApiKey(provider);
	if (apiKey === '') {
		state.error = 'API Key を入力してください。';
		return;
	}
	state.loading = true;
	state.error = null;
	try {
		const result = await forkApi<{ models: ModelOption[]; cached: boolean }>('admin/fork/translation/models', {
			provider,
			apiKey,
			refresh,
		});
		state.models = result.models;
		state.cached = result.cached;
		state.loaded = true;
	} catch (err) {
		state.error = errorMessage(err, 'モデル一覧の取得に失敗しました');
	} finally {
		state.loading = false;
	}
}

const form = {
	...baseForm,
	async save() {
		try {
			await baseForm.save();
			const provider = form.state.activeProvider;
			if (provider === 'plamo' || provider === 'gemini') {
				modelStates[provider].loaded = false;
				modelStates[provider].cached = false;
				await loadModels(provider);
			}
		} catch (err) {
			await os.alert({
				type: 'error',
				text: errorMessage(err, '保存に失敗しました'),
			});
		}
	},
};

watch(() => form.state.activeProvider, (provider) => {
	if (provider !== 'plamo' && provider !== 'gemini') return;
	const state = modelStates[provider];
	if (state.loaded || state.loading) return;
	if (getApiKey(provider) !== '') void loadModels(provider);
});

if (initialConfig.activeProvider === 'plamo' || initialConfig.activeProvider === 'gemini') {
	if (getApiKey(initialConfig.activeProvider) !== '') void loadModels(initialConfig.activeProvider);
}

if (enabled) void loadUsage();
</script>

<style lang="scss" scoped>
.modelTools {
	display: flex;
	align-items: center;
	gap: 12px;
	flex-wrap: wrap;
}

.modelCaption {
	color: var(--MI_THEME-fgTransparentWeak);
	font-size: 82%;
}

.modelError {
	color: var(--MI_THEME-warn);
	font-size: 82%;
}

.usageToolbar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	flex-wrap: wrap;
}

.usageHint {
	color: var(--MI_THEME-fgTransparentWeak);
	font-size: 84%;
}

.usageSummary {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
	gap: 12px;
}

.usageSummaryItem {
	display: grid;
	gap: 4px;
	padding: 14px 16px;
	border: solid 1px var(--MI_THEME-divider);
	border-radius: var(--MI-radius);
	background: var(--MI_THEME-panel);

	span {
		color: var(--MI_THEME-fgTransparentWeak);
		font-size: 86%;
	}

	strong {
		font-size: 140%;
		font-variant-numeric: tabular-nums;
	}
}

.usageChart {
	display: grid;
	grid-template-columns: repeat(7, minmax(0, 1fr));
	gap: 8px;
	padding: 16px;
	border: solid 1px var(--MI_THEME-divider);
	border-radius: var(--MI-radius);
	background: var(--MI_THEME-panel);
}

.usageDay {
	display: grid;
	grid-template-rows: auto 120px auto auto;
	gap: 6px;
	align-items: end;
	min-width: 0;
	text-align: center;
	font-size: 82%;
}

.usageDayValue {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	color: var(--MI_THEME-fgTransparentWeak);
	font-variant-numeric: tabular-nums;
}

.usageBarTrack {
	display: flex;
	align-items: flex-end;
	justify-content: center;
	height: 120px;
}

.usageBarFill {
	width: min(60%, 28px);
	min-height: 2px;
	border-radius: 6px 6px 2px 2px;
	background: var(--MI_THEME-accent);
	transition: height 0.2s;
}

.usageDayLabel {
	font-weight: 700;
	font-variant-numeric: tabular-nums;
}

.usageDaySub {
	color: var(--MI_THEME-fgTransparentWeak);
}

.usageProviders {
	display: grid;
	gap: 6px;
}

.usageProviderRow {
	display: flex;
	justify-content: space-between;
	gap: 12px;
	padding: 8px 12px;
	border: solid 1px var(--MI_THEME-divider);
	border-radius: var(--MI-radius);
	background: var(--MI_THEME-panel);
	font-size: 86%;
}

.usageState {
	display: grid;
	place-items: center;
	padding: 20px 0;
	color: var(--MI_THEME-fgTransparentWeak);
	text-align: center;
}
</style>
