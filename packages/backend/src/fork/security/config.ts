/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { DataSource } from 'typeorm';
import { forkFlags, type ForkFlags } from '@/fork/flags.js';
import { MiForkSecurityConfig } from './entity.js';

export const SECURITY_CONFIG_ID = 'default';
export const SECURITY_ACTIONS = ['allow', 'logOnly', 'block'] as const;
export type SecurityAction = typeof SECURITY_ACTIONS[number];
export const SIGNUP_IP_COUNTRY_MODES = ['disabled', 'allowlist', 'denylist'] as const;
export type SignupIpCountryMode = typeof SIGNUP_IP_COUNTRY_MODES[number];

export type SignupIpConfig = {
	enabled: boolean;
	countryMode: SignupIpCountryMode;
	countries: string[];
	countryAction: SecurityAction;
	unknownCountryAction: SecurityAction;
	untrustedIpAction: SecurityAction;
	dataFailureMode: 'open' | 'closed';
	torAction: SecurityAction;
	spamhausDropAction: SecurityAction;
	vpnAction: SecurityAction;
	datacenterAction: SecurityAction;
	icloudRelayAction: SecurityAction;
	allowlistCidrs: string[];
	allowlistAsns: number[];
	logRetentionDays: number;
};

export type EmailValidationConfig = {
	enabled: boolean;
	disposableAction: SecurityAction;
	mxAction: SecurityAction;
	dnsFailureAction: SecurityAction;
	spfDmarcAction: SecurityAction;
	logRetentionDays: number;
};

export const DEFAULT_SIGNUP_IP_CONFIG: SignupIpConfig = {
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
};

export const DEFAULT_EMAIL_VALIDATION_CONFIG: EmailValidationConfig = {
	enabled: false,
	disposableAction: 'logOnly',
	mxAction: 'logOnly',
	dnsFailureAction: 'logOnly',
	spfDmarcAction: 'logOnly',
	logRetentionDays: 365,
};

export function isForkSignupIpRestrictionEnabled(flags: Pick<ForkFlags, 'signup_ip_restriction'> = forkFlags): boolean {
	return flags.signup_ip_restriction;
}

export function isForkEnhancedEmailValidationEnabled(flags: Pick<ForkFlags, 'enhanced_email_validation'> = forkFlags): boolean {
	return flags.enhanced_email_validation;
}

function normalizeAction(value: unknown, fallback: SecurityAction): SecurityAction {
	return SECURITY_ACTIONS.includes(value as SecurityAction) ? value as SecurityAction : fallback;
}

function normalizeStringArray(value: unknown): string[] {
	if (!Array.isArray(value)) return [];
	return [...new Set(value.filter((item): item is string => typeof item === 'string').map(item => item.trim()).filter(item => item !== ''))];
}

function normalizeNumberArray(value: unknown): number[] {
	if (!Array.isArray(value)) return [];
	return [...new Set(value.map(Number).filter(Number.isInteger).filter(item => item > 0))];
}

function normalizeRetentionDays(value: unknown, fallback: number): number {
	const n = Number(value);
	if (!Number.isFinite(n)) return fallback;
	return Math.min(3650, Math.max(1, Math.floor(n)));
}

export function normalizeSignupIpConfig(raw: unknown): SignupIpConfig {
	const input = raw != null && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, unknown> : {};
	const countryMode = SIGNUP_IP_COUNTRY_MODES.includes(input.countryMode as SignupIpCountryMode)
		? input.countryMode as SignupIpCountryMode
		: DEFAULT_SIGNUP_IP_CONFIG.countryMode;
	return {
		enabled: input.enabled === true,
		countryMode,
		countries: [...new Set(normalizeStringArray(input.countries).map(code => code.toUpperCase()))],
		countryAction: normalizeAction(input.countryAction, DEFAULT_SIGNUP_IP_CONFIG.countryAction),
		unknownCountryAction: normalizeAction(input.unknownCountryAction, DEFAULT_SIGNUP_IP_CONFIG.unknownCountryAction),
		untrustedIpAction: normalizeAction(input.untrustedIpAction, DEFAULT_SIGNUP_IP_CONFIG.untrustedIpAction),
		dataFailureMode: input.dataFailureMode === 'closed' ? 'closed' : 'open',
		torAction: normalizeAction(input.torAction, DEFAULT_SIGNUP_IP_CONFIG.torAction),
		spamhausDropAction: normalizeAction(input.spamhausDropAction, DEFAULT_SIGNUP_IP_CONFIG.spamhausDropAction),
		vpnAction: normalizeAction(input.vpnAction, DEFAULT_SIGNUP_IP_CONFIG.vpnAction),
		datacenterAction: normalizeAction(input.datacenterAction, DEFAULT_SIGNUP_IP_CONFIG.datacenterAction),
		icloudRelayAction: normalizeAction(input.icloudRelayAction, DEFAULT_SIGNUP_IP_CONFIG.icloudRelayAction),
		allowlistCidrs: normalizeStringArray(input.allowlistCidrs),
		allowlistAsns: normalizeNumberArray(input.allowlistAsns),
		logRetentionDays: normalizeRetentionDays(input.logRetentionDays, DEFAULT_SIGNUP_IP_CONFIG.logRetentionDays),
	};
}

export function normalizeEmailValidationConfig(raw: unknown): EmailValidationConfig {
	const input = raw != null && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, unknown> : {};
	return {
		enabled: input.enabled === true,
		disposableAction: normalizeAction(input.disposableAction, DEFAULT_EMAIL_VALIDATION_CONFIG.disposableAction),
		mxAction: normalizeAction(input.mxAction, DEFAULT_EMAIL_VALIDATION_CONFIG.mxAction),
		dnsFailureAction: normalizeAction(input.dnsFailureAction, DEFAULT_EMAIL_VALIDATION_CONFIG.dnsFailureAction),
		spfDmarcAction: normalizeAction(input.spfDmarcAction, DEFAULT_EMAIL_VALIDATION_CONFIG.spfDmarcAction),
		logRetentionDays: normalizeRetentionDays(input.logRetentionDays, DEFAULT_EMAIL_VALIDATION_CONFIG.logRetentionDays),
	};
}

export async function loadSecurityConfigRow(db: DataSource): Promise<MiForkSecurityConfig | null> {
	return await db.getRepository(MiForkSecurityConfig).findOneBy({ id: SECURITY_CONFIG_ID });
}

export async function loadSignupIpConfig(db: DataSource): Promise<SignupIpConfig> {
	return normalizeSignupIpConfig((await loadSecurityConfigRow(db))?.signupIpConfig);
}

export async function loadEmailValidationConfig(db: DataSource): Promise<EmailValidationConfig> {
	return normalizeEmailValidationConfig((await loadSecurityConfigRow(db))?.emailValidationConfig);
}

async function saveConfigSection(db: DataSource, section: 'signupIpConfig' | 'emailValidationConfig', value: Record<string, unknown>): Promise<MiForkSecurityConfig> {
	const repo = db.getRepository(MiForkSecurityConfig);
	return await db.transaction(async em => {
		await em.query('SELECT pg_advisory_xact_lock(hashtext($1))', ['fork-security-config']);
		const txRepo = em.getRepository(MiForkSecurityConfig);
		let row = await txRepo.findOneBy({ id: SECURITY_CONFIG_ID });
		if (row == null) {
			row = txRepo.create({
				id: SECURITY_CONFIG_ID,
				signupIpConfig: { ...DEFAULT_SIGNUP_IP_CONFIG },
				emailValidationConfig: { ...DEFAULT_EMAIL_VALIDATION_CONFIG },
				updatedAt: new Date(),
			});
		}
		row[section] = value;
		row.updatedAt = new Date();
		return await txRepo.save(row);
	});
}

export async function saveSignupIpConfig(db: DataSource, config: SignupIpConfig): Promise<SignupIpConfig> {
	const normalized = normalizeSignupIpConfig(config);
	await saveConfigSection(db, 'signupIpConfig', normalized as unknown as Record<string, unknown>);
	return normalized;
}

export async function saveEmailValidationConfig(db: DataSource, config: EmailValidationConfig): Promise<EmailValidationConfig> {
	const normalized = normalizeEmailValidationConfig(config);
	await saveConfigSection(db, 'emailValidationConfig', normalized as unknown as Record<string, unknown>);
	return normalized;
}

export function pickStricterAction(a: SecurityAction, b: SecurityAction): SecurityAction {
	const severity: Record<SecurityAction, number> = { allow: 0, logOnly: 1, block: 2 };
	return severity[a] >= severity[b] ? a : b;
}
