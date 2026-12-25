/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { url } from '@@/js/config.js';

type RiricaBridgeAccount = {
	id: string;
	username: string;
	name: string | null;
	instanceUrl: string;
	avatarUrl: string | null;
	/** シェルが各サーバーでのブート時に /api/meta から保存した値（旧シェルでは undefined） */
	instanceName?: string | null;
	instanceIconUrl?: string | null;
	instanceThemeColor?: string | null;
	/** 'native'（パスワードログイン）/ 'miauth' / 'manual'（旧シェルでは undefined） */
	tokenKind?: string | null;
	/** Misskey のユーザー id（台帳の id とは別。旧シェルでは undefined） */
	userId?: string | null;
	active: boolean;
};

type RiricaBridge = {
	/** view: 'signin' ならログインの画面で開く（旧シェルでは無視されてアカウントのタブが開く） */
	openLauncher?: (options?: { view?: 'signin' }) => void;
	listAccounts?: () => RiricaBridgeAccount[];
	switchAccount?: (id: string) => boolean;
	openNotificationSettings?: () => void;
	getAccountToken?: (id: string) => Promise<string | null>;
};

/**
 * frontend が missRirica シェルから読み込まれているか。
 * 「`url`（instance_url メタ由来）が配信オリジンと異なる」かつ「シェルが boot 前に定義する
 * `window.__ririca` ブリッジが存在する」の両方で判定する。オリジン比較だけだと、
 * リバースプロキシ等で config.url と実アクセス先が異なる通常 Web 配信まで真になってしまう。
 */
export const isStandaloneServing = url !== window.location.origin && '__ririca' in window;

/**
 * シェル（missRirica）が `window.__ririca.openLauncher` を公開していれば呼び出し、
 * 呼べた場合に true を返す。standalone 配信でないときやフックが未提供のときは false を返し、
 * 呼び出し側は従来のサインインダイアログにフォールバックすること。
 * `{ view: 'signin' }` を渡すと、Riricaメニューのログインの画面（アカウントの追加）で開く。
 */
export function openRiricaLauncher(options?: { view?: 'signin' }): boolean {
	if (!isStandaloneServing) return false;
	const ririca = (window as Window & { __ririca?: RiricaBridge }).__ririca;
	if (!ririca?.openLauncher) return false;
	ririca.openLauncher(options);
	return true;
}

/**
 * シェル（MissRirica）の通知設定を開く。シェルが古く専用フックを持たないときは
 * ランチャ表示にフォールバックする。呼べた場合に true を返す。
 */
export function openRiricaNotificationSettings(): boolean {
	if (!isStandaloneServing) return false;
	const ririca = (window as Window & { __ririca?: RiricaBridge }).__ririca;
	if (ririca?.openNotificationSettings) {
		ririca.openNotificationSettings();
		return true;
	}
	return openRiricaLauncher();
}

/**
 * シェルのアカウント台帳を列挙する。standalone 配信でないとき・フック未提供のときは null。
 */
export function listRiricaAccounts(): RiricaBridgeAccount[] | null {
	if (!isStandaloneServing) return null;
	const ririca = (window as Window & { __ririca?: RiricaBridge }).__ririca;
	if (!ririca?.listAccounts) return null;
	try {
		return ririca.listAccounts();
	} catch {
		return null;
	}
}

/**
 * 使用中アカウントのトークン種別を返す。standalone でない・不明のときは null。
 * サードパーティトークン（miauth / manual）では /api/i にメール情報などの
 * シークレットが含まれないため、表示の抑制判断に使う。
 */
export function activeRiricaTokenKind(): string | null {
	const accounts = listRiricaAccounts();
	return accounts?.find(x => x.active)?.tokenKind ?? null;
}

/**
 * シェル台帳のアカウントへ切り替える（シェルがリロードで反映する）。
 * 呼べなかったときは false を返す。
 */
export function switchRiricaAccount(id: string): boolean {
	if (!isStandaloneServing) return false;
	const ririca = (window as Window & { __ririca?: RiricaBridge }).__ririca;
	if (!ririca?.switchAccount) return false;
	return ririca.switchAccount(id) === true;
}

/**
 * シェルの台帳のうち、接続中のサーバーのアカウントを列挙する。
 * standalone 配信でないとき・フック未提供のときは null。
 */
export function listRiricaAccountsOnThisServer(): RiricaBridgeAccount[] | null {
	const accounts = listRiricaAccounts();
	if (accounts == null) return null;
	return accounts.filter(x => {
		try {
			return new URL(x.instanceUrl).origin === url;
		} catch {
			return false;
		}
	});
}

/**
 * シェルの台帳のアカウントのトークンを受け取る（投稿フォームで別のアカウントとして投稿するときなど）。
 * シェルは接続中のサーバーのアカウントのトークンだけを返す。
 * standalone 配信でないとき・シェルが古く getAccountToken を持たないとき・受け取れないときは null。
 */
export async function getRiricaAccountToken(id: string): Promise<string | null> {
	if (!isStandaloneServing) return null;
	const ririca = (window as Window & { __ririca?: RiricaBridge }).__ririca;
	if (!ririca?.getAccountToken) return null;
	try {
		const token = await ririca.getAccountToken(id);
		return typeof token === 'string' && token !== '' ? token : null;
	} catch {
		return null;
	}
}

/**
 * シェルの台帳のうち、接続中のサーバーの、指定した Misskey のユーザー id のアカウントを返す。
 * 見つからないとき・standalone 配信でないときは null。
 */
export function findRiricaAccountOnThisServer(userId: string): RiricaBridgeAccount | null {
	return listRiricaAccountsOnThisServer()?.find(x => x.userId === userId) ?? null;
}
