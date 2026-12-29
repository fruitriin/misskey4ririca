<!--
SPDX-FileCopyrightText: tpp57
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div v-if="ipEnabled || emailEnabled" class="_gaps_m">
	<MkFolder v-if="ipEnabled" :defaultOpen="false">
		<template #label>登録 IP 制限・IP インテリジェンス（フォーク）</template>
		<div class="_gaps_m">
			<MkSwitch v-model="ipConfig.enabled">新規登録時の IP 制限を有効にする</MkSwitch>
			<MkSelect v-model="ipConfig.countryMode" :items="countryModeItems">
				<template #label>国制限モード</template>
			</MkSelect>
			<MkInput v-model="countriesText">
				<template #label>国コード（カンマ区切り）</template>
				<template #caption>例: JP, US, GB</template>
			</MkInput>
			<div class="actionsRow">
				<MkSelect v-model="ipConfig.countryAction" :items="actionItems"><template #label>国制限アクション</template></MkSelect>
				<MkSelect v-model="ipConfig.unknownCountryAction" :items="actionItems"><template #label>国不明時</template></MkSelect>
				<MkSelect v-model="ipConfig.untrustedIpAction" :items="actionItems"><template #label>プライベート/不正 IP</template></MkSelect>
			</div>
			<div class="actionsRow">
				<MkSelect v-model="ipConfig.torAction" :items="actionItems"><template #label>Tor</template></MkSelect>
				<MkSelect v-model="ipConfig.spamhausDropAction" :items="actionItems"><template #label>Spamhaus DROP</template></MkSelect>
				<MkSelect v-model="ipConfig.icloudRelayAction" :items="actionItems"><template #label>iCloud Private Relay</template></MkSelect>
			</div>
			<div class="actionsRow">
				<MkSelect v-model="ipConfig.vpnAction" :items="actionItems"><template #label>VPN</template></MkSelect>
				<MkSelect v-model="ipConfig.datacenterAction" :items="actionItems"><template #label>データセンター</template></MkSelect>
				<MkSelect v-model="ipConfig.dataFailureMode" :items="failureModeItems"><template #label>データ未取得時</template></MkSelect>
			</div>
			<MkInput v-model="allowlistCidrsText">
				<template #label>許可 CIDR（カンマ区切り）</template>
			</MkInput>
			<MkInput v-model="allowlistAsnsText">
				<template #label>許可 ASN（カンマ区切り）</template>
			</MkInput>
			<MkInput v-model.number="ipConfig.logRetentionDays" type="number" :min="1" :max="3650">
				<template #label>IP ログ保存日数</template>
			</MkInput>

			<div class="buttons">
				<MkButton primary :disabled="busy" @click="saveIp">保存</MkButton>
				<MkButton :disabled="busy" @click="updateIpData">{{ updatingData ? '取得中...' : 'IP データを更新' }}</MkButton>
			</div>
			<div v-if="ipMessage" class="message">{{ ipMessage }}</div>
			<div v-if="sources.length > 0" class="sources">
				<div v-for="source in sources" :key="source.name" class="source">
					<span>{{ source.label }}</span>
					<span>{{ source.exists ? `${Math.round(source.size / 1024)} KB` : '未取得' }}</span>
				</div>
			</div>

			<div class="testRow">
				<MkInput v-model="testIp" placeholder="8.8.8.8">
					<template #label>IP テスト</template>
				</MkInput>
				<MkButton :disabled="busy" @click="testIpAddress">判定</MkButton>
			</div>
			<pre v-if="ipTestResult" class="result">{{ JSON.stringify(ipTestResult, null, 2) }}</pre>
		</div>
	</MkFolder>

	<MkFolder v-if="emailEnabled" :defaultOpen="false">
		<template #label>強化メール検証（フォーク）</template>
		<div class="_gaps_m">
			<MkInfo>DNS/MX/SPF/DMARC と使い捨てドメインを確認します。SMTP（TCP 25）は使用しません。</MkInfo>
			<MkSwitch v-model="emailConfig.enabled">強化メール検証を有効にする</MkSwitch>
			<div class="actionsRow">
				<MkSelect v-model="emailConfig.disposableAction" :items="actionItems"><template #label>使い捨てドメイン</template></MkSelect>
				<MkSelect v-model="emailConfig.mxAction" :items="actionItems"><template #label>MX なし</template></MkSelect>
			</div>
			<div class="actionsRow">
				<MkSelect v-model="emailConfig.dnsFailureAction" :items="actionItems"><template #label>DNS 障害</template></MkSelect>
				<MkSelect v-model="emailConfig.spfDmarcAction" :items="actionItems"><template #label>SPF/DMARC なし</template></MkSelect>
			</div>
			<MkInput v-model.number="emailConfig.logRetentionDays" type="number" :min="1" :max="3650">
				<template #label>ログ保存日数</template>
			</MkInput>
			<div class="buttons">
				<MkButton primary :disabled="busy" @click="saveEmail">保存</MkButton>
			</div>
			<div v-if="emailMessage" class="message">{{ emailMessage }}</div>
			<div class="testRow">
				<MkInput v-model="testEmail" placeholder="user@example.com">
					<template #label>メール検証テスト</template>
				</MkInput>
				<MkButton :disabled="busy" @click="testEmailAddress">検証</MkButton>
			</div>
			<pre v-if="emailTestResult" class="result">{{ JSON.stringify(emailTestResult, null, 2) }}</pre>
		</div>
	</MkFolder>
</div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import MkButton from '@/components/MkButton.vue';
import MkFolder from '@/components/MkFolder.vue';
import MkInfo from '@/components/MkInfo.vue';
import MkInput from '@/components/MkInput.vue';
import MkSelect from '@/components/MkSelect.vue';
import MkSwitch from '@/components/MkSwitch.vue';
import { forkApi } from '@/fork/api.js';
import { isForkFlagEnabled } from '@/fork/flags.js';

type Action = 'allow' | 'logOnly' | 'block';

type IpConfig = {
	enabled: boolean;
	countryMode: string;
	countries: string[];
	countryAction: Action;
	unknownCountryAction: Action;
	untrustedIpAction: Action;
	dataFailureMode: 'open' | 'closed';
	torAction: Action;
	spamhausDropAction: Action;
	vpnAction: Action;
	datacenterAction: Action;
	icloudRelayAction: Action;
	allowlistCidrs: string[];
	allowlistAsns: number[];
	logRetentionDays: number;
};
type EmailConfig = {
	enabled: boolean;
	disposableAction: Action;
	mxAction: Action;
	dnsFailureAction: Action;
	spfDmarcAction: Action;
	logRetentionDays: number;
};
type SourceStatus = { name: string; label: string; exists: boolean; size: number; updatedAt: string | null };

const ipEnabled = isForkFlagEnabled('signup_ip_restriction');
const emailEnabled = isForkFlagEnabled('enhanced_email_validation');
const actionItems: { value: Action; label: string }[] = [
	{ value: 'allow', label: '許可' },
	{ value: 'logOnly', label: 'ログのみ' },
	{ value: 'block', label: '拒否' },
];
const countryModeItems = [
	{ value: 'disabled', label: '無効' },
	{ value: 'allowlist', label: '許可リスト' },
	{ value: 'denylist', label: '拒否リスト' },
];
const failureModeItems = [
	{ value: 'open', label: '許可 (fail-open)' },
	{ value: 'closed', label: '拒否 (fail-closed)' },
];

const ipConfig = ref<IpConfig>({
	enabled: false,
	countryMode: 'disabled',
	countries: [],
	countryAction: 'logOnly',
	unknownCountryAction: 'logOnly',
	untrustedIpAction: 'logOnly',
	dataFailureMode: 'open',
	torAction: 'logOnly',
	spamhausDropAction: 'logOnly',
	vpnAction: 'logOnly',
	datacenterAction: 'logOnly',
	icloudRelayAction: 'logOnly',
	allowlistCidrs: [],
	allowlistAsns: [],
	logRetentionDays: 365,
});
const countriesText = ref('');
const allowlistCidrsText = ref('');
const allowlistAsnsText = ref('');
const sources = ref<SourceStatus[]>([]);
const emailConfig = ref<EmailConfig>({
	enabled: false,
	disposableAction: 'logOnly',
	mxAction: 'logOnly',
	dnsFailureAction: 'logOnly',
	spfDmarcAction: 'logOnly',
	logRetentionDays: 365,
});
const busy = ref(false);
const updatingData = ref(false);
const ipMessage = ref('');
const emailMessage = ref('');
const testIp = ref('8.8.8.8');
const ipTestResult = ref<unknown>(null);
const testEmail = ref('');
const emailTestResult = ref<unknown>(null);

function joinText(values: unknown): string {
	return Array.isArray(values) ? values.join(', ') : '';
}

function parseList(value: string): string[] {
	return value.split(/[,\n\s]+/).map(item => item.trim()).filter(item => item !== '');
}

function parseNumbers(value: string): number[] {
	return parseList(value).map(Number).filter(Number.isInteger).filter(n => n > 0);
}

function applyIpResponse(res: { config: IpConfig & { countries?: string[] }; sources?: SourceStatus[] }): void {
	ipConfig.value = {
		...ipConfig.value,
		...res.config,
		countries: Array.isArray(res.config.countries) ? res.config.countries : [],
		allowlistCidrs: res.config.allowlistCidrs ?? [],
		allowlistAsns: res.config.allowlistAsns ?? [],
	};
	countriesText.value = joinText(res.config.countries);
	allowlistCidrsText.value = joinText(res.config.allowlistCidrs);
	allowlistAsnsText.value = joinText(res.config.allowlistAsns);
	if (res.sources) sources.value = res.sources;
}

async function loadIp(): Promise<void> {
	if (!ipEnabled) return;
	try {
		applyIpResponse(await forkApi('admin/fork/signup-ip/config'));
	} catch (err) {
		ipMessage.value = err instanceof Error ? err.message : String(err);
	}
}

async function saveIp(): Promise<void> {
	busy.value = true;
	ipMessage.value = '';
	try {
		const res = await forkApi<{ config: IpConfig; sources?: SourceStatus[] }>('admin/fork/signup-ip/config', {
			...ipConfig.value,
			countries: parseList(countriesText.value).map(code => code.toUpperCase()),
			allowlistCidrs: parseList(allowlistCidrsText.value),
			allowlistAsns: parseNumbers(allowlistAsnsText.value),
		});
		applyIpResponse(res);
		ipMessage.value = '保存しました';
	} catch (err) {
		ipMessage.value = err instanceof Error ? err.message : String(err);
	} finally {
		busy.value = false;
	}
}

async function updateIpData(): Promise<void> {
	updatingData.value = true;
	ipMessage.value = '';
	try {
		const res = await forkApi<{ updated: string[]; failed: { name: string; error: string }[]; sources: SourceStatus[] }>('admin/fork/signup-ip/update-data');
		sources.value = res.sources;
		ipMessage.value = `更新: ${res.updated.length}件 / 失敗: ${res.failed.length}件`;
	} catch (err) {
		ipMessage.value = err instanceof Error ? err.message : String(err);
	} finally {
		updatingData.value = false;
	}
}

async function testIpAddress(): Promise<void> {
	try {
		ipTestResult.value = await forkApi('admin/fork/signup-ip/test', { ip: testIp.value });
	} catch (err) {
		ipMessage.value = err instanceof Error ? err.message : String(err);
	}
}

async function loadEmail(): Promise<void> {
	if (!emailEnabled) return;
	try {
		const res = await forkApi<{ config: EmailConfig }>('admin/fork/email-validation/config');
		emailConfig.value = res.config;
	} catch (err) {
		emailMessage.value = err instanceof Error ? err.message : String(err);
	}
}

async function saveEmail(): Promise<void> {
	busy.value = true;
	emailMessage.value = '';
	try {
		const res = await forkApi<{ config: EmailConfig }>('admin/fork/email-validation/config', { ...emailConfig.value });
		emailConfig.value = res.config;
		emailMessage.value = '保存しました';
	} catch (err) {
		emailMessage.value = err instanceof Error ? err.message : String(err);
	} finally {
		busy.value = false;
	}
}

async function testEmailAddress(): Promise<void> {
	try {
		emailTestResult.value = await forkApi('admin/fork/email-validation/test', { email: testEmail.value });
	} catch (err) {
		emailMessage.value = err instanceof Error ? err.message : String(err);
	}
}

if (ipEnabled) void loadIp();
if (emailEnabled) void loadEmail();
</script>

<style lang="scss" scoped>
.actionsRow {
	display: flex;
	flex-wrap: wrap;
	gap: 12px;
}

.actionsRow > * {
	min-width: 140px;
	flex: 1;
}

.buttons,
.testRow {
	display: flex;
	align-items: flex-end;
	gap: 10px;
	flex-wrap: wrap;
}

.testRow > :first-child {
	flex: 1;
	min-width: 180px;
}

.message {
	color: var(--MI_THEME-fgTransparentWeak);
	font-size: 88%;
}

.sources {
	display: grid;
	gap: 4px;
	font-size: 84%;
	color: var(--MI_THEME-fgTransparentWeak);
}

.source {
	display: flex;
	justify-content: space-between;
	gap: 12px;
}

.result {
	max-height: 260px;
	overflow: auto;
	padding: 10px;
	border-radius: var(--MI-radius);
	background: var(--MI_THEME-bg);
	font-size: 82%;
	white-space: pre-wrap;
}
</style>
