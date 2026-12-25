/**
 * MissRirica（Misskey 用の iOS / Android クライアント。Capacitor のシェル）との連携。
 *
 * シェルはこの画面を自分のオリジン（capacitor://localhost など）から配信し、接続先のサーバーを
 * instance_url メタ（config.ts）で渡す。ログイン・アカウントの切り替え・通知の設定はシェルの画面
 * （Riricaメニュー）が受け持つので、画面側の入口はシェルに委ねる。
 * シェルが boot.js より先に `window.__ririca` を定義する。
 */
import { url } from "@/config";

type RiricaBridgeAccount = {
	id: string;
	username: string;
	name: string | null;
	instanceUrl: string;
	avatarUrl: string | null;
	instanceName?: string | null;
	instanceIconUrl?: string | null;
	instanceThemeColor?: string | null;
	/** 'native'（パスワードログイン）/ 'miauth' / 'manual' */
	tokenKind?: string | null;
	/** Misskey のユーザー id（台帳の id とは別。古いシェルでは undefined） */
	userId?: string | null;
	active: boolean;
};

type RiricaBridge = {
	openLauncher?: (options?: { view?: string }) => void;
	listAccounts?: () => RiricaBridgeAccount[];
	switchAccount?: (id: string) => boolean;
	openNotificationSettings?: () => void;
	getAccountToken?: (id: string) => Promise<string | null>;
};

function bridge(): RiricaBridge | undefined {
	return (window as Window & { __ririca?: RiricaBridge }).__ririca;
}

/**
 * 画面が MissRirica のシェルから読み込まれているか。
 * 「接続先（instance_url メタ由来の url）が配信オリジンと違う」かつ「シェルのブリッジがある」の両方で判定する
 */
export const isStandaloneServing =
	url !== window.location.origin && "__ririca" in window;

/**
 * 翻訳（ロケール）の取得先。シェルは言語ごとの翻訳を /vite/<言語>/locale.json に同梱する
 * （/vite/ はシェルが組むときに /vite/<フォーク名>/ へ書き換える）。ふつうの Web 配信ではサーバーの /assets/locales/
 */
export function localeUrl(lang: string, version: string): string {
	return isStandaloneServing
		? `/vite/${lang}/locale.json`
		: `/assets/locales/${lang}.${version}.json`;
}

/** Riricaメニューを開く。開けたら true（standalone でない・シェルが古いときは false） */
export function openRiricaLauncher(options?: { view?: string }): boolean {
	if (!isStandaloneServing) return false;
	const ririca = bridge();
	if (!ririca?.openLauncher) return false;
	ririca.openLauncher(options);
	return true;
}

/** Riricaメニューの通知の設定を開く。専用の口が無い古いシェルでは Riricaメニューを開く */
export function openRiricaNotificationSettings(): boolean {
	if (!isStandaloneServing) return false;
	const ririca = bridge();
	if (ririca?.openNotificationSettings) {
		ririca.openNotificationSettings();
		return true;
	}
	return openRiricaLauncher();
}

/** シェルのアカウント台帳。standalone でない・口が無いときは null */
export function listRiricaAccounts(): RiricaBridgeAccount[] | null {
	if (!isStandaloneServing) return null;
	const ririca = bridge();
	if (!ririca?.listAccounts) return null;
	try {
		return ririca.listAccounts();
	} catch {
		return null;
	}
}

/** シェルの台帳のアカウントへ切り替える（シェルが読み直す）。切り替えられなければ false */
export function switchRiricaAccount(id: string): boolean {
	if (!isStandaloneServing) return false;
	const ririca = bridge();
	if (!ririca?.switchAccount) return false;
	return ririca.switchAccount(id) === true;
}

/** シェルの台帳のうち、接続中のサーバーのアカウント。standalone でない・listAccounts が無いときは null */
export function listRiricaAccountsOnThisServer(): RiricaBridgeAccount[] | null {
	const accounts = listRiricaAccounts();
	if (accounts == null) return null;
	return accounts.filter((a) => {
		try {
			return new URL(a.instanceUrl).origin === url;
		} catch {
			return false;
		}
	});
}

/**
 * シェルの台帳のアカウントのトークンを受け取る（投稿フォームで別のアカウントとして投稿するときなど）。
 * シェルは接続中のサーバーのアカウントのトークンだけを返す。standalone でない・シェルが古い・受け取れないときは null
 */
export async function getRiricaAccountToken(id: string): Promise<string | null> {
	if (!isStandaloneServing) return null;
	const ririca = bridge();
	if (!ririca?.getAccountToken) return null;
	try {
		const token = await ririca.getAccountToken(id);
		return typeof token === "string" && token !== "" ? token : null;
	} catch {
		return null;
	}
}
