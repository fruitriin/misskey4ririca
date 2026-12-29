/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import * as fs from 'node:fs';
import { randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
import { Resolver } from 'node:dns/promises';
import { domainToASCII } from 'node:url';
import type { DataSource } from 'typeorm';
import { MiForkEmailValidationLog } from './entity.js';
import {
	isForkEnhancedEmailValidationEnabled,
	loadEmailValidationConfig,
	pickStricterAction,
	type EmailValidationConfig,
	type SecurityAction,
} from './config.js';
import { IP_INTEL_SOURCES, securityDataDir } from './ip-intel.js';

const BUILTIN_DISPOSABLE = [
	'mailinator.com',
	'yopmail.com',
	'guerrillamail.com',
	'tempmail.com',
	'temp-mail.org',
	'10minutemail.com',
	'throwawaymail.com',
	'dispostable.com',
	'trashmail.com',
	'sharklasers.com',
];

export type EmailValidationResult = {
	available: boolean;
	decision: SecurityAction;
	reasons: string[];
	normalizedDomain: string | null;
	checks: {
		format: boolean;
		disposableDomain: boolean;
		mxResolved: boolean;
		dnsFailure: boolean;
		hasSpf: boolean;
		hasDmarc: boolean;
	};
};

const disposableCache = new Map<string, Set<string>>();

function loadDisposableSet(rootDir: string): Set<string> {
	const dir = securityDataDir(rootDir);
	const cached = disposableCache.get(dir);
	if (cached != null) return cached;
	const set = new Set<string>(BUILTIN_DISPOSABLE);
	try {
		const text = fs.readFileSync(resolve(dir, IP_INTEL_SOURCES.disposable.file), 'utf8');
		for (const line of text.split('\n')) {
			const domain = line.trim().toLowerCase();
			if (domain !== '' && !domain.startsWith('#')) set.add(domain);
		}
	} catch {
		// ローカルリストが未取得でも組み込みリストで判定する
	}
	disposableCache.set(dir, set);
	return set;
}

function isDisposableDomain(domain: string, set: Set<string>): boolean {
	let current = domain;
	while (current.includes('.')) {
		if (set.has(current)) return true;
		const index = current.indexOf('.');
		current = current.slice(index + 1);
	}
	return set.has(current);
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
	return new Promise<T>((resolvePromise, reject) => {
		const timer = setTimeout(() => reject(new Error('DNS timeout')), timeoutMs);
		promise.then(value => {
			clearTimeout(timer);
			resolvePromise(value);
		}, err => {
			clearTimeout(timer);
			reject(err);
		});
	});
}

function dnsErrorIsMissing(err: unknown): boolean {
	const code = (err as NodeJS.ErrnoException | null)?.code;
	return code === 'ENOTFOUND' || code === 'ENODATA' || code === 'NXDOMAIN';
}

export async function validateEmailDomain(
	rootDir: string,
	emailAddress: string,
	config: EmailValidationConfig,
): Promise<EmailValidationResult> {
	const base: EmailValidationResult = {
		available: true,
		decision: 'allow',
		reasons: [],
		normalizedDomain: null,
		checks: {
			format: false,
			disposableDomain: false,
			mxResolved: false,
			dnsFailure: false,
			hasSpf: false,
			hasDmarc: false,
		},
	};

	const trimmed = emailAddress.trim();
	const at = trimmed.lastIndexOf('@');
	if (at <= 0 || at === trimmed.length - 1 || /\s/.test(trimmed)) {
		return { ...base, available: false, decision: 'block', reasons: ['format'] };
	}
	const rawDomain = trimmed.slice(at + 1).toLowerCase().replace(/\.+$/, '');
	const domain = domainToASCII(rawDomain).toLowerCase();
	if (domain === '' || !domain.includes('.')) {
		return { ...base, available: false, decision: 'block', reasons: ['format'] };
	}
	base.checks.format = true;
	base.normalizedDomain = domain;

	let decision: SecurityAction = 'allow';
	const reasons: string[] = [];
	const apply = (action: SecurityAction, reason: string) => {
		if (action === 'allow') return;
		if (!reasons.includes(reason)) reasons.push(reason);
		decision = pickStricterAction(decision, action);
	};

	const disposable = isDisposableDomain(domain, loadDisposableSet(rootDir));
	base.checks.disposableDomain = disposable;
	if (disposable) apply(config.disposableAction, 'disposable');

	const resolver = new Resolver({ timeout: 5000, tries: 2 });
	try {
		const mx = await withTimeout(resolver.resolveMx(domain), 6000);
		base.checks.mxResolved = mx.some(record => record.exchange != null && record.exchange !== '');
		if (!base.checks.mxResolved) apply(config.mxAction, 'mxMissing');
	} catch (err) {
		if (dnsErrorIsMissing(err)) {
			apply(config.mxAction, 'mxMissing');
		} else {
			base.checks.dnsFailure = true;
			apply(config.dnsFailureAction, 'dnsFailure');
		}
	}

	try {
		const txt = await withTimeout(resolver.resolveTxt(domain), 6000);
		base.checks.hasSpf = txt.some(records => records.join('').toLowerCase().startsWith('v=spf1'));
	} catch (err) {
		if (!dnsErrorIsMissing(err)) {
			base.checks.dnsFailure = true;
			apply(config.dnsFailureAction, 'dnsFailure');
		}
	}
	try {
		const dmarc = await withTimeout(resolver.resolveTxt(`_dmarc.${domain}`), 6000);
		base.checks.hasDmarc = dmarc.some(records => records.join('').toLowerCase().startsWith('v=dmarc1'));
	} catch (err) {
		if (!dnsErrorIsMissing(err)) {
			base.checks.dnsFailure = true;
			apply(config.dnsFailureAction, 'dnsFailure');
		}
	}
	if (!base.checks.hasSpf || !base.checks.hasDmarc) {
		apply(config.spfDmarcAction, 'spfDmarcMissing');
	}

	return {
		...base,
		decision,
		reasons,
		available: (decision as SecurityAction) !== 'block',
	};
}

export async function logEmailValidation(
	db: DataSource,
	domain: string | null,
	result: EmailValidationResult,
	retentionDays: number,
): Promise<void> {
	if (domain == null || (result.decision === 'allow' && result.reasons.length === 0)) return;
	try {
		const now = new Date();
		await db.query('DELETE FROM fork_email_validation_log WHERE "expiresAt" < now()').catch(() => undefined);
		await db.getRepository(MiForkEmailValidationLog).insert({
			id: randomBytes(12).toString('hex'),
			domain: domain.slice(0, 256),
			action: result.decision,
			reasons: result.reasons,
			source: 'fork-local',
			createdAt: now,
			expiresAt: new Date(now.getTime() + retentionDays * 24 * 60 * 60 * 1000),
		});
	} catch {
		// ログ書き込み失敗でサインアップを止めない
	}
}

export async function validateEmailWithForkConfig(
	db: DataSource,
	rootDir: string,
	emailAddress: string,
	options: { log?: boolean } = {},
): Promise<EmailValidationResult | null> {
	if (!isForkEnhancedEmailValidationEnabled()) return null;
	const config = await loadEmailValidationConfig(db);
	if (!config.enabled) return null;
	const result = await validateEmailDomain(rootDir, emailAddress, config);
	if (options.log !== false) {
		await logEmailValidation(db, result.normalizedDomain, result, config.logRetentionDays);
	}
	return result;
}
