<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<SearchMarker path="/settings/accounts" :label="i18n.ts.accounts" :keywords="['accounts']" icon="ti ti-users">
	<div class="_gaps">
		<div class="_buttons">
			<MkButton primary @click="addAccount"><i class="ti ti-plus"></i> {{ i18n.ts.addAccount }}</MkButton>
			<MkButton v-if="!isStandaloneServing" primary @click="syncSubAccounts"><i class="ti ti-reload"></i> {{ i18n.ts.syncSubAccounts }}</MkButton>
			<!--<MkButton @click="refreshAllAccounts"><i class="ti ti-refresh"></i></MkButton>-->
		</div>

		<template v-for="x in accounts" :key="x.host + x.id">
			<div :class="[subAccounts.includes(x.id) ? $style.subAccount : null, $i && (x.id === $i.id) ? $style.currentAccount : null]">
				<div :class="$style.label">{{ ($i && x.id === $i.id) ? i18n.ts.currentAccount : subAccounts.includes(x.id) ? i18n.ts.subAccountOfCurrentAccount : ""}}</div>
				<MkUserCardMini v-if="x.user" :user="x.user" :class="$style.user" @click.prevent="showMenu(x.host, x.id, x.user.username, $event)"/>
			</div>
		</template>
	</div>
</SearchMarker>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue';
import * as Misskey from 'misskey-js';
import type { MenuItem } from '@/types/menu.js';
import MkButton from '@/components/MkButton.vue';
import * as os from '@/os.js';
import { misskeyApi } from '@/utility/misskey-api.js';
import { unisonReload } from '@/utility/unison-reload.js';
import { $i } from '@/i.js';
import { switchAccount, removeAccount, login, getAccountWithSigninDialog, getAccountWithSignupDialog, getSubAccountWithSignupDialog, getAccounts, addSubAccounts } from '@/accounts.js';
import { i18n } from '@/i18n.js';
import { definePage } from '@/page.js';
import MkUserCardMini from '@/components/MkUserCardMini.vue';
import { prefer } from '@/preferences.js';
import { isStandaloneServing, openRiricaLauncher, findRiricaAccountOnThisServer } from '@/utility/ririca-bridge.js';

const accounts = ref(await getAccounts());
const subAccounts = ref<string[]>([]);

onMounted(async () => {
	// MissRirica standalone: サードパーティのトークン（MiAuth・手動）では i/get-sub-account-tokens が失敗するので、失敗しても一覧は組む
	await addSubAccounts().then((res) => {
			subAccounts.value = res.map(r => r.id);
		}).catch((err) => { if (!isStandaloneServing) throw err; });
	accounts.value = await getAccounts();
});

function refreshAllAccounts() {
	// TODO
}

async function syncSubAccounts() {
	await addSubAccounts();
	unisonReload();
}

function showMenu(host: string, id: string, username: string, ev: PointerEvent) {
	if ($i && id === $i.id) {
		return;
	}
	let menu: MenuItem[];

	menu = [{
		text: i18n.ts.switch,
		icon: 'ti ti-switch-horizontal',
		action: () => switchAccount(host, id),
	}, {
		text: i18n.ts.remove,
		icon: 'ti ti-trash',
		action: async () => { await removeAccount(host, id); unisonReload(); },
	}];

	// MissRirica standalone: アカウントの台帳はシェル側が持つ（ririca/token-signin）。
	// 削除は Riricaメニューのアカウントのタブで行う。使用中のアカウントには切り替えを出さない
	if (isStandaloneServing) {
		menu = [...(findRiricaAccountOnThisServer(id)?.active === true ? [] : [{
			text: i18n.ts.switch,
			icon: 'ti ti-switch-horizontal',
			action: () => switchAccount(host, id),
		}]), {
			// standalone 専用のため日本語直書き（アカウントメニューの「Riricaメニューへ戻る」と同じ扱い）
			text: 'Riricaメニューで削除',
			icon: 'ti ti-trash',
			action: () => { openRiricaLauncher(); },
		}];
	}

	if (subAccounts.value.includes(id)) {
		menu.push({
			text: i18n.ts.closeSubAccount,
			icon: 'ti ti-x',
			danger: true,
			action: () => deleteSubAccount(host, { id, username }),
		});
	}

	os.popupMenu(menu, ev.currentTarget ?? ev.target);
}

function addAccount(ev: PointerEvent) {
	// MissRirica standalone: アカウントの追加は Riricaメニューのログインの画面で行う（台帳に入れるため）
	if (openRiricaLauncher({ view: 'signin' })) return;

	os.popupMenu([{
		text: i18n.ts.existingAccount,
		action: () => { addExistingAccount(); },
	}, {
		text: i18n.ts.createAccount,
		action: () => { createAccount(); },
	}, {
		text: i18n.ts.createSubAccount,
		action: () => { createSubAccount(); },
	}], ev.currentTarget ?? ev.target);
}

function addExistingAccount() {
	getAccountWithSigninDialog().then((res) => {
		if (res != null) {
			unisonReload();
		}
	});
}

function createAccount() {
	getAccountWithSignupDialog().then((res) => {
		if (res != null) {
			login(res.token);
		}
	});
}

function createSubAccount() {
	getSubAccountWithSignupDialog().then((res) => {
		unisonReload();
	});
}

async function deleteSubAccount(host: string, user: Pick<Misskey.entities.User, "id" | "username">) {
	{
		const { canceled } = await os.confirm({
			type: 'warning',
			text: i18n.tsx.deleteNamedAccountConfirm({ username: user.username }),
		});
		if (canceled) return;
	}

	const auth = await os.authenticateDialog();
	if (auth.canceled) return;

	await os.apiWithDialog('i/delete-sub-account', {
		subAccountId: user.id,
		password: auth.result.password,
		token: auth.result.token,
	});

	await os.alert({
		title: i18n.ts._accountDelete.started,
		// MissRirica standalone: removeAccount は frontend の保存だけを消し、シェルの台帳には残るため、Riricaメニューで消してもらう。
		// standalone 専用のため日本語直書き
		text: isStandaloneServing ? `Riricaメニューでも @${user.username} を削除してください` : undefined,
	});
	
	await removeAccount(host, user.id);
	if (openRiricaLauncher()) return;
	unisonReload();
}

const headerActions = computed(() => []);

const headerTabs = computed(() => []);

definePage(() => ({
	title: i18n.ts.accounts,
	icon: 'ti ti-users',
}));
</script>

<style lang="scss" module>
.user {
	cursor: pointer;
}

.unknownUser {
	display: flex;
	align-items: center;
	text-align: start;
	padding: 16px;
	background: var(--MI_THEME-panel);
	border-radius: 8px;
	font-size: 0.9em;
}

.unknownUserAvatarMock {
	display: block;
	width: 34px;
	height: 34px;
	line-height: 34px;
	text-align: center;
	font-size: 16px;
	margin-right: 12px;
	background-color: color-mix(in srgb, var(--MI_THEME-fg), transparent 85%);
	color: color-mix(in srgb, var(--MI_THEME-fg), transparent 25%);
	border-radius: 50%;
}

.unknownUserTitle {
	display: block;
	width: 100%;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	line-height: 18px;
}

.unknownUserSub {
	display: block;
	width: 100%;
	font-size: 95%;
	opacity: 0.7;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	line-height: 16px;
}

.currentAccount {
	> .label {
		color: var(--MI_THEME-fgOnAccent);
	}
	padding: 0;
	background-color: var(--MI_THEME-accent);
	border: 2px solid var(--MI_THEME-accent);
	border-radius: 8px;
}

.subAccount {
	> .label {
		color: var(--MI_THEME-infoFg);
	}
	padding: 0;
	background-color: var(--MI_THEME-infoBg);
	border-radius: 8px;
	border: 2px solid var(--MI_THEME-infoBg);
}
</style>
