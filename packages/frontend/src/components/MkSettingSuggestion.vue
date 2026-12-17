<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div v-if="$i" class="_gaps_s">
	<!-- ririca: サードパーティトークン（MiAuth・手動）では /api/i にパスキー・メール・二段階認証の情報が含まれず
		常に「未設定」に見えるため、standalone ではネイティブトークンのときだけ設定の提案を出す -->
	<MkInfo v-if="thereIsUnresolvedAbuseReport" warn>{{ i18n.ts.thereIsUnresolvedAbuseReportWarning }} <MkA to="/admin/abuses" class="_link">{{ i18n.ts.check }}</MkA></MkInfo>
	<MkInfo v-else-if="!hideAccountSecuritySuggestions && !$i.securityKeysList?.length && webAuthnSupported()" warn>{{ i18n.ts.passkeyNotConfiguredWarning }} <MkA to="/settings/security#register-key" class="_link">{{ i18n.ts.configure }}</MkA></MkInfo>
	<MkInfo v-else-if="!hideAccountSecuritySuggestions && instance.enableEmail && !$i.emailVerified" warn>{{ i18n.ts.emailNotConfiguredWarning }} <MkA to="/settings/email" class="_link">{{ i18n.ts.configure }}</MkA></MkInfo>
	<MkInfo v-else-if="!hideAccountSecuritySuggestions && !$i.twoFactorEnabled" warn>{{ i18n.ts.twoFactorNotConfiguredWarning }} <MkA to="/settings/security" class="_link">{{ i18n.ts.configure }}</MkA></MkInfo>
</div>
</template>

<script lang="ts" setup>
import { browserSupportsWebAuthn as webAuthnSupported } from '@simplewebauthn/browser';
import { ref } from 'vue';
import { $i } from '@/i.js';
import MkInfo from '@/components/MkInfo.vue';
import { i18n } from '@/i18n.js';
import { instance } from '@/instance.js';
import { misskeyApi } from '@/utility/misskey-api.js';
import { isStandaloneServing, activeRiricaTokenKind } from '@/utility/ririca-bridge.js';

const thereIsUnresolvedAbuseReport = ref(false);
const hideAccountSecuritySuggestions = isStandaloneServing && activeRiricaTokenKind() !== 'native';

if ($i?.isAdmin || $i?.isModerator) {
	misskeyApi('admin/abuse-user-reports', {
		state: 'unresolved',
		limit: 1,
	}).then(reports => {
		thereIsUnresolvedAbuseReport.value = reports.length > 0;
	});
}
</script>
