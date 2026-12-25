/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { defineAsyncComponent, ref } from 'vue';
import * as Misskey from 'misskey-js';
import { apiUrl, host } from '@@/js/config.js';
import type { MenuItem } from '@/types/menu.js';
import { showSuspendedDialog } from '@/utility/show-suspended-dialog.js';
import { i18n } from '@/i18n.js';
import { miLocalStorage } from '@/local-storage.js';
import { waiting, popup, popupMenu, success, alert } from '@/os.js';
import { unisonReload, reloadChannel } from '@/utility/unison-reload.js';
import { misskeyApi } from '@/utility/misskey-api.js';
import { prefer } from '@/preferences.js';
import { store } from '@/store.js';
import { $i } from '@/i.js';
import { signout } from '@/signout.js';
import { isStandaloneServing, listRiricaAccounts, listRiricaAccountsOnThisServer, findRiricaAccountOnThisServer, getRiricaAccountToken, switchRiricaAccount, openRiricaLauncher } from '@/utility/ririca-bridge.js';

type AccountWithToken = Misskey.entities.MeDetailed & { token: string };

export async function getAccounts(): Promise<{
	host: string;
	id: Misskey.entities.User['id'];
	username: Misskey.entities.User['username'];
	user?: Misskey.entities.MeDetailed | null;
	token: string | null;
}[]> {
	const tokens = store.s.accountTokens;
	const accountInfos = store.s.accountInfos;
	const accounts = prefer.s.accounts;
	// MissRirica standalone: アカウントの台帳はシェル側が持つ（ririca/token-signin）。
	// prefer.s.accounts には設定のバックアップの復元などで台帳に無いアカウントが残り、
	// トークンも store に無いため、接続中のサーバーの台帳のアカウントをシェルから受け取ったトークンで返す
	if (isStandaloneServing) {
		const shellAccounts = listRiricaAccountsOnThisServer() ?? [];
		const results = await Promise.all(shellAccounts.map(async shellAccount => {
			const userId = shellAccount.userId;
			if (userId == null) return null;
			const token = await getRiricaAccountToken(shellAccount.id);
			if (token == null) return null;
			// この画面でまだ開いていないアカウントは store にユーザー情報が無いので、台帳の名前とアバターで出す
			// （無いままだと設定のアカウントの一覧に出ない）
			const ledgerUser = {
				id: userId,
				username: shellAccount.username,
				host: null,
				name: shellAccount.name,
				avatarUrl: shellAccount.avatarUrl,
				avatarDecorations: [],
				avatarBlurhash: null,
			} as unknown as Misskey.entities.MeDetailed;
			return {
				host,
				id: userId,
				username: shellAccount.username,
				user: store.s.accountInfos[host + '/' + userId] ?? ledgerUser,
				token,
			};
		}));
		return results.filter(x => x != null);
	}

	return accounts.map(([host, user]) => ({
		host,
		id: user.id,
		username: user.username,
		user: accountInfos[host + '/' + user.id],
		token: tokens[host + '/' + user.id] ?? null,
	}));
}

async function addAccount(host: string, user: Misskey.entities.MeDetailed, token: AccountWithToken['token']) {
	const key = host + '/' + user.id;
	await store.set('accountTokens', { ...store.s.accountTokens, [key]: token });
	await store.set('accountInfos', { ...store.s.accountInfos, [key]: user });
	if (!prefer.s.accounts.some(x => x[0] === host && x[1].id === user.id)) {
		prefer.commit('accounts', [...prefer.s.accounts, [host, { id: user.id, username: user.username }]]);
	}
}

export async function removeAccount(host: string, id: AccountWithToken['id']) {
	const tokens = JSON.parse(JSON.stringify(store.s.accountTokens));
	delete tokens[host + '/' + id];
	await store.set('accountTokens', tokens);
	const accountInfos = JSON.parse(JSON.stringify(store.s.accountInfos));
	delete accountInfos[host + '/' + id];
	await store.set('accountInfos', accountInfos);

	prefer.commit('accounts', prefer.s.accounts.filter(x => x[0] !== host || x[1].id !== id));
}

const isAccountDeleted = Symbol('isAccountDeleted');
const isTokenRevoked = Symbol('isTokenRevoked');

function fetchAccount(token: string, id?: string, forceShowDialog?: boolean): Promise<Misskey.entities.MeDetailed> {
	return new Promise((done, fail) => {
		window.fetch(`${apiUrl}/i`, {
			method: 'POST',
			body: JSON.stringify({
				i: token,
			}),
			headers: {
				'Content-Type': 'application/json',
			},
		})
			.then(res => new Promise<Misskey.entities.MeDetailed | { error: Record<string, any> }>((done2, fail2) => {
				if (res.status >= 500 && res.status < 600) {
					// サーバーエラー(5xx)の場合をrejectとする
					// （認証エラーなど4xxはresolve）
					return fail2(res);
				}
				res.json().then(done2, fail2);
			}))
			.then(async res => {
				if ('error' in res) {
					if (res.error.id === 'a8c724b3-6e9c-4b46-b1a8-bc3ed6258370') {
						// SUSPENDED
						if (forceShowDialog || $i && (token === $i.token || id === $i.id)) {
							await showSuspendedDialog();
						}
					} else if (res.error.id === 'e5b3b9f0-2b8f-4b9f-9c1f-8c5c1b2e1b1a') {
						// USER_IS_DELETED
						// アカウントが削除されている
						if (forceShowDialog || $i && (token === $i.token || id === $i.id)) {
							await alert({
								type: 'error',
								title: i18n.ts.accountDeleted,
								text: i18n.ts.accountDeletedDescription,
							});
						}
					} else if (res.error.id === 'b0a7f5f8-dc2f-4171-b91f-de88ad238e14') {
						// AUTHENTICATION_FAILED
						// トークンが無効化されていたりアカウントが削除されたりしている
						fail(isTokenRevoked);
						return;
					} else {
						await alert({
							type: 'error',
							title: i18n.ts.failedToFetchAccountInformation,
							text: JSON.stringify(res.error),
						});
					}

					fail(isAccountDeleted);
				} else {
					done(res);
				}
			})
			.catch(fail);
	});
}

export function replaceCurrentAccountData(accountData: Misskey.entities.MeDetailed) {
	if (!$i) return;
	const token = $i.token;
	for (const key of Object.keys($i)) {
		delete $i[key as keyof typeof $i];
	}
	for (const [key, value] of Object.entries(accountData)) {
		($i[key as keyof typeof accountData] as any) = value;
	}
	store.set('accountInfos', { ...store.s.accountInfos, [host + '/' + $i.id]: $i });
	$i.token = token;
	miLocalStorage.setItem('account', JSON.stringify($i));
}

export function updateCurrentAccount(accountData: Partial<Misskey.entities.MeDetailed>) {
	if (!$i) return;
	for (const [key, value] of Object.entries(accountData)) {
		($i[key as keyof typeof accountData] as any) = value;
	}

	store.set('accountInfos', { ...store.s.accountInfos, [host + '/' + $i.id]: $i });

	miLocalStorage.setItem('account', JSON.stringify($i));
}

export async function refreshCurrentAccount() {
	if (!$i) return;
	const me = $i;
	return fetchAccount($i.token, $i.id).then(async user => {
		replaceCurrentAccountData(user);
		await addAccount(host, user, me.token);
	}).catch(async reason => {
		if (reason === isTokenRevoked) {
			await recoverCurrentAccount();
		} else if (reason === isAccountDeleted) {
			removeAccount(host, me.id);
			if (Object.keys(store.s.accountTokens).length > 0) {
				login(Object.values(store.s.accountTokens)[0]);
			} else {
				signout();
			}
		}
	});
}

type SavedCredential = { user: Misskey.entities.MeDetailed; token: string };
let currentAccountRecovery: Promise<void> | null = null;

function signinDialog(initialUsername?: string, message?: string): Promise<(Misskey.entities.SigninFlowResponse & { finished: true }) | null> {
	return new Promise(resolve => {
		const { dispose } = popup(defineAsyncComponent(() => import('@/components/MkSigninDialog.vue')), { initialUsername, message }, {
			done: resolve,
			cancelled: () => resolve(null),
			closed: () => dispose(),
		});
	});
}

async function reauthenticateAccount(id: string): Promise<SavedCredential | null> {
	// MissRirica standalone: ここで得たトークンはシェルの台帳に入らないため、ログインし直しは Riricaメニューのログインの画面で行う
	if (isStandaloneServing) {
		// 使用中のトークンがまだ使えるなら何もしない（myTokenRegenerated はネイティブのトークンを作り直したときに、MiAuth のトークンの接続にも届く）
		if ($i != null && $i.id === id) {
			const me = $i;
			const stillUsable = await fetchAccount(me.token, id).then(() => true, reason => reason !== isTokenRevoked);
			if (stillUsable) return null;
		}
		await alert({ type: 'error', title: i18n.ts.tokenRevoked, text: i18n.ts.tokenRevokedDescription });
		if (openRiricaLauncher({ view: 'signin' })) return null;
	}

	const cached = store.s.accountInfos[host + '/' + id] ?? ($i?.id === id ? $i : undefined);
	const parents = cached?.accountParents;
	const root = parents?.length ? parents[parents.length - 1] : parents ? { id, username: cached!.username } : undefined;
	const result = await signinDialog(root?.username, parents == null || parents.length > 0 ? i18n.ts.mainAccountInfo : i18n.ts.tokenRevokedDescription);
	if (result == null) return null;
	const credentials = new Map<string, SavedCredential>();

	async function collect(token: string) {
		const user = await fetchAccount(token);
		if (credentials.has(user.id)) return;
		credentials.set(user.id, { user, token });
		for (const child of await misskeyApi('i/get-sub-account-tokens', {}, token)) {
			await collect(child.i);
		}
	}

	if (root && result.id !== root.id) {
		await alert({ type: 'error', text: i18n.ts.signinFailed });
		return null;
	}
	await collect(result.i);
	const destination = credentials.get(id);
	if (!destination) {
		await alert({ type: 'error', text: i18n.ts.signinFailed });
		return null;
	}
	for (const credential of credentials.values()) {
		await addAccount(host, credential.user, credential.token);
	}
	return destination;
}

export function recoverCurrentAccount(): Promise<void> {
	if (!$i) return Promise.resolve();
	if (currentAccountRecovery) return currentAccountRecovery;
	const me = $i;
	currentAccountRecovery = (async () => {
		const recovered = await reauthenticateAccount(me.id);
		if (recovered) await login(recovered.token);
	})().finally(() => {
		currentAccountRecovery = null;
	});
	return currentAccountRecovery;
}

export async function login(token: AccountWithToken['token'], redirect?: string) {
	const showing = ref(true);
	const { dispose } = popup(defineAsyncComponent(() => import('@/components/MkWaitingDialog.vue')), {
		success: false,
		showing: showing,
	}, {
		closed: () => dispose(),
	});

	if ($i) {
		const previousToken = $i.token;
		await fetchAccount(previousToken, undefined, true).then((previous) => addAccount(host, previous, previousToken)).catch(reason => {
			if (reason !== isTokenRevoked && reason !== isAccountDeleted) throw reason;
		});
	}

	const me = await fetchAccount(token, undefined, true).catch(reason => {
		showing.value = false;
		throw reason;
	});

	miLocalStorage.setItem('account', JSON.stringify({
		...me,
		token,
	}));

	await addAccount(host, me, token);
	await addSubAccounts(token);

	if (redirect) {
		// 他のタブは再読み込みするだけ
		reloadChannel.postMessage(null);
		// このページはredirectで指定された先に移動
		window.location.href = redirect;
		return;
	}

	unisonReload();
}

export async function switchAccount(host: string, id: string, callback?: ((account: Misskey.entities.MeDetailed) => void) | null | undefined, username?: string | undefined) {
	// MissRirica standalone: 切り替えはシェルの台帳で行う（frontend の保存だけを書き換えると、
	// 開き直したときにシェルが台帳の使用中のアカウントで開くため、切り替わらない）。台帳に無ければ Riricaメニューを開く
	// 投稿フォームのアカウントの選択（callback あり）は切り替えないので除く
	if (isStandaloneServing && callback == null) {
		const shellAccount = findRiricaAccountOnThisServer(id);
		if (shellAccount == null) openRiricaLauncher();
		else if (!shellAccount.active) switchRiricaAccount(shellAccount.id);
		return;
	}

	async function next(token: string) {
		if (!callback) {
			await login(token);
		} else {
			const me = await fetchAccount(token, undefined, true);
			await addAccount(host, me, token);
			await addSubAccounts(token);
			callback(me);
		}
	}

	const token = store.s.accountTokens[host + '/' + id];
	if (token) {
		try {
			await next(token);
		} catch (reason) {
			if (reason !== isTokenRevoked) throw reason;
			const recovered = await reauthenticateAccount(id);
			if (recovered) await next(recovered.token);
		}
	} else {
		const subAccounts = await addSubAccounts();
		for (const account of subAccounts) {
			if (account.id === id) {
				return await next(account.i);
			}
		}
		const { dispose } = popup(defineAsyncComponent(() => import('@/components/MkSigninDialog.vue')), { initialUsername: username }, {
			done: async (res: Misskey.entities.SigninFlowResponse & { finished: true }) => {
				await next(res.i);
			},
			closed: () => {
				dispose();
			},
		});
	}
}

export async function getAccountMenu(opts: {
	includeCurrentAccount?: boolean;
	withExtraOperation: boolean;
	active?: Misskey.entities.User['id'];
	onChoose?: (account: Misskey.entities.MeDetailed) => void;
}) {
	if ($i == null) throw new Error('No current account');
	const me = $i;

	const callback = opts.onChoose;

	function createItem(host: string, id: Misskey.entities.User['id'], username: Misskey.entities.User['username'], account: Misskey.entities.MeDetailed | null | undefined, token: string | null): MenuItem {
		if (account) {
			return {
				type: 'user' as const,
				user: account,
				active: opts.active != null ? opts.active === id : false,
				action: async () => { switchAccount(host, id, callback, username); },
			};
		} else {
			return {
				type: 'button' as const,
				text: username,
				active: opts.active != null ? opts.active === id : false,
				action: async () => { switchAccount(host, id, callback, username); },
			};
		}
	}

	const menuItems: MenuItem[] = [];

	// MissRirica standalone: アカウントの台帳はシェル側が持つ（ririca/token-signin）。
	// 切り替えはシェル台帳から行い、追加・管理はランチャへ委譲する。
	// アカウント新規作成の導線はストア規約対応のため出さない
	if (opts.withExtraOperation && isStandaloneServing) {
		// アプリアイコン（シェルが配信する /ririca-icon.png）を MkAvatar で描くための最小限のユーザー形
		const riricaIconUser = {
			id: 'missririca',
			username: 'missririca',
			host: null,
			name: 'MissRirica',
			avatarUrl: '/ririca-icon.png',
			avatarDecorations: [],
			avatarBlurhash: null,
		} as unknown as Misskey.entities.User;
		menuItems.push({
			type: 'link',
			text: i18n.ts.profile,
			to: `/@${$i.username}`,
			avatar: $i,
		}, {
			type: 'button',
			avatar: riricaIconUser,
			// シェル（ランチャ）へ戻る明示導線。standalone 専用ブロックのため
			// アプリの呼称（Riricaメニュー）を直書きしている
			text: 'Riricaメニューへ戻る',
			action: () => {
				openRiricaLauncher();
			},
		}, {
			type: 'divider',
		});
		const MkInstanceTicker = defineAsyncComponent(() => import('@/components/MkInstanceTicker.vue'));
		const shellAccounts = listRiricaAccounts() ?? [];
		const currentInstanceUrl = shellAccounts.find(x => x.active)?.instanceUrl ?? null;
		// サーバーごとにグルーピングし、ノートのサーバー情報表示（MkInstanceTicker）を
		// ヘッダーとして置く。並び順はシェルの台帳の順で固定する（接続中のサーバーで
		// 入れ替えると、切り替えるたびに位置が変わって押し間違えるため。並べ替えは
		// シェルのランチャで行う）
		const byInstance = new Map<string, typeof shellAccounts>();
		for (const shellAccount of shellAccounts) {
			const group = byInstance.get(shellAccount.instanceUrl) ?? [];
			group.push(shellAccount);
			byInstance.set(shellAccount.instanceUrl, group);
		}
		const instanceUrls = [...byInstance.keys()];
		for (const instanceUrl of instanceUrls) {
			const instanceHost = new URL(instanceUrl).host;
			const groupAccounts = byInstance.get(instanceUrl) ?? [];
			// シェルが保存したサーバー情報（名前・アイコン・テーマ色）があればそれで描画する。
			// 無い（そのサーバーでまだブートしていない・旧シェル）場合は favicon 推測に退避
			const savedMeta = groupAccounts.find(x => x.instanceIconUrl != null || x.instanceName != null || x.instanceThemeColor != null);
			// メニューの他項目と左端を揃える（端に密着しすぎるため 8px の余白を足す）
			const tickerStyle = 'margin: 0 8px; border-radius: 4px;';
			menuItems.push({
				type: 'component',
				component: MkInstanceTicker,
				props: instanceUrl === currentInstanceUrl
					// 接続中のサーバーはローカルインスタンスの情報（名前・テーマ色・アイコン）で描画される
					? { host: null, style: tickerStyle }
					: {
						host: instanceHost,
						instance: {
							name: savedMeta?.instanceName ?? instanceHost,
							faviconUrl: savedMeta?.instanceIconUrl ?? `${instanceUrl}/favicon.ico`,
							themeColor: savedMeta?.instanceThemeColor ?? null,
						},
						style: tickerStyle,
					},
			});
			for (const shellAccount of groupAccounts) {
				// MkAvatar が要求する最小限のユーザー形（台帳が持つのはアバター URL まで）
				const avatarUser = {
					id: shellAccount.id,
					username: shellAccount.username,
					host: instanceHost,
					name: shellAccount.name,
					avatarUrl: shellAccount.avatarUrl,
					avatarDecorations: [],
					avatarBlurhash: null,
				} as unknown as Misskey.entities.User;
				menuItems.push({
					type: 'button',
					avatar: avatarUser,
					// standalone 専用ブロックのため日本語直書き（「Riricaメニューへ戻る」と同じ扱い）
					text: (shellAccount.name ? `${shellAccount.name} (@${shellAccount.username})` : `@${shellAccount.username}`)
						+ (shellAccount.active ? '（使用中）' : ''),
					action: () => {
						if (!shellAccount.active) switchRiricaAccount(shellAccount.id);
					},
				});
			}
		}
		menuItems.push({
			type: 'divider',
		}, {
			type: 'button',
			icon: 'ti ti-plus',
			text: i18n.ts.addAccount,
			action: () => {
				openRiricaLauncher();
			},
		});
		return menuItems;
	}

	// MissRirica standalone: 投稿フォームなどのアカウントの選択も、接続中のサーバーの台帳のアカウントから組む。
	// トークンは選んだときにシェルから受け取る
	if (!opts.withExtraOperation && isStandaloneServing) {
		if (opts.includeCurrentAccount) {
			// 使用中のアカウントは switchAccount を通さない（i/get-sub-account-tokens はサードパーティのトークンでは失敗し、callback が呼ばれない）
			menuItems.push({
				type: 'user',
				user: me,
				active: opts.active != null ? opts.active === me.id : false,
				action: () => { callback?.(me); },
			});
		}
		for (const shellAccount of listRiricaAccountsOnThisServer() ?? []) {
			const userId = shellAccount.userId;
			if (userId == null || userId === me.id) continue;
			// MkAvatar が要求する最小限のユーザー形（台帳が持つのはアバター URL まで）
			const avatarUser = {
				id: userId,
				username: shellAccount.username,
				host: null,
				name: shellAccount.name,
				avatarUrl: shellAccount.avatarUrl,
				avatarDecorations: [],
				avatarBlurhash: null,
			} as unknown as Misskey.entities.User;
			menuItems.push({
				type: 'button',
				avatar: avatarUser,
				text: shellAccount.name ? `${shellAccount.name} (@${shellAccount.username})` : `@${shellAccount.username}`,
				active: opts.active != null ? opts.active === userId : false,
				action: async () => {
					if (callback == null) {
						switchRiricaAccount(shellAccount.id);
						return;
					}
					const token = await getRiricaAccountToken(shellAccount.id);
					if (token == null) {
						await alert({
							type: 'error',
							text: 'cannot find the token of the selected account.',
						});
						return;
					}
					fetchAccount(token, userId).then(account => {
						callback(account);
					});
				},
			});
		}
		return menuItems;
	}

	// TODO: $iのホストも比較したいけど通常null
	const accountItems = (await getAccounts().then(accounts => accounts.filter(x => x.id !== me.id))).map(a => createItem(a.host, a.id, a.username, a.user, a.token));

	if (opts.withExtraOperation) {
		menuItems.push({
			type: 'link',
			text: i18n.ts.profile,
			to: `/@${$i.username}`,
			avatar: $i,
		}, {
			type: 'divider',
		});

		if (opts.includeCurrentAccount) {
			menuItems.push(createItem(host, $i.id, $i.username, $i, $i.token));
		}

		menuItems.push(...accountItems);

		menuItems.push({
			type: 'parent',
			icon: 'ti ti-plus',
			text: i18n.ts.addAccount,
			children: [{
				text: i18n.ts.existingAccount,
				action: () => {
					getAccountWithSigninDialog().then(res => {
						if (res != null) {
							success();
						}
					});
				},
			}, {
				text: i18n.ts.createAccount,
				action: () => {
					getAccountWithSignupDialog().then(res => {
						if (res != null) {
							switchAccount(host, res.id);
						}
					});
				},
			}, {
				text: i18n.ts.createSubAccount,
				action: () => {
					getSubAccountWithSignupDialog().then(res => {
						if (res != null) {
							switchAccount(host, res.id);
						}
					});
				},
			}],
		}, {
			type: 'link',
			icon: 'ti ti-users',
			text: i18n.ts.manageAccounts,
			to: '/settings/accounts',
		});
	} else {
		if (opts.includeCurrentAccount) {
			menuItems.push(createItem(host, $i.id, $i.username, $i, $i.token));
		}

		menuItems.push(...accountItems);
	}

	return menuItems;
}

export function getAccountWithSigninDialog(): Promise<{ id: string, token: string } | null> {
	// MissRirica standalone: ここで足したアカウントはシェルの台帳に入らず、getAccounts() にも出ないため、
	// アカウントの追加はシェルの Riricaメニュー（ログインの画面）で行う
	if (openRiricaLauncher({ view: 'signin' })) return Promise.resolve(null);

	return new Promise((resolve) => {
		const { dispose } = popup(defineAsyncComponent(() => import('@/components/MkSigninDialog.vue')), {
			beforeLogin: async (username: string) => !(await getAccounts()).some(account => account.host === host && account.username.toLowerCase() === username.toLowerCase()),
		}, {
			done: async (res: Misskey.entities.SigninFlowResponse & { finished: true }) => {
				const saved = (await getAccounts()).find(account => account.host === host && account.id === res.id);
				if (saved?.token) {
					try {
						await fetchAccount(saved.token);
						await alert({ type: 'info', text: i18n.ts.alreadyLoggedIn });
						resolve(null);
						return;
					} catch (reason) {
						if (reason !== isTokenRevoked) throw reason;
					}
				}

				const user = await fetchAccount(res.i, res.id, true);
				await addAccount(host, user, res.i);
				await addSubAccounts(res.i);
				if ($i?.id === res.id) {
					await login(res.i);
					return;
				}
				resolve({ id: res.id, token: res.i });
			},
			loginIntercepted: async (username: string) => {
				const account = (await getAccounts()).find(entry => entry.host === host && entry.username.toLowerCase() === username.toLowerCase())!;
				try {
					if (account.token) {
						await fetchAccount(account.token);
						await alert({ type: 'info', text: i18n.ts.alreadyLoggedIn });
						resolve(null);
						return;
					}
				} catch (reason) {
					if (reason !== isTokenRevoked) throw reason;
				}
				const recovered = await reauthenticateAccount(account.id);
				if (recovered && $i?.id === account.id) await login(recovered.token);
				resolve(recovered ? { id: recovered.user.id, token: recovered.token } : null);
			},
			cancelled: () => {
				resolve(null);
			},
			closed: () => {
				dispose();
			},
		});
	});
}

export async function addSubAccounts(token?: string | null | undefined) {
	const res = await misskeyApi('i/get-sub-account-tokens', {}, token);
	for (const entry of res) {
		const user = await fetchAccount(entry.i, entry.id, true);
		await addAccount(host, user, entry.i);
	}
	return res;
}

export function getAccountWithSignupDialog(): Promise<{ id: string, token: string } | null> {
	return new Promise((resolve) => {
		const { dispose } = popup(defineAsyncComponent(() => import('@/components/MkSignupDialog.vue')), {}, {
			done: async (res: Misskey.entities.SignupResponse) => {
				const user = JSON.parse(JSON.stringify(res));
				delete user.token;
				await addAccount(host, user, res.token);
				resolve({ id: res.id, token: res.token });
			},
			cancelled: () => {
				resolve(null);
			},
			closed: () => {
				dispose();
			},
		});
	});
}

export function getSubAccountWithSignupDialog(): Promise<{ id: string, token: string } | null> {
	return new Promise((resolve) => {
		const { dispose } = popup(defineAsyncComponent(() => import('@/components/MkSubAccountSignupDialog.vue')), {}, {
			done: async (res) => {
				const user = await fetchAccount(res.i, res.id, true);
				await addAccount(host, user, res.i);
				resolve({ id: res.id, token: res.i });
			},
			cancelled: () => {
				resolve(null);
			},
			closed: () => {
				dispose();
			},
		});
	});
}
