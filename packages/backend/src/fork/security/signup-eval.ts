/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { randomBytes } from 'node:crypto';
import type { DataSource } from 'typeorm';
import { MiForkSignupIpLog } from './entity.js';
import {
	isForkSignupIpRestrictionEnabled,
	loadSignupIpConfig,
} from './config.js';
import { evaluateIpIntel, evaluateSignupIpPolicy, type IpIntel } from './ip-intel.js';

export type SignupIpCheckResult = {
	decision: 'allow' | 'logOnly' | 'block';
	reasons: string[];
	allowlisted: boolean;
	intel: IpIntel;
	logged: boolean;
};

function logId(): string {
	return randomBytes(12).toString('hex');
}

export async function evaluateAndLogSignupIp(
	db: DataSource,
	rootDir: string,
	ip: string,
	userId: string | null = null,
): Promise<SignupIpCheckResult | null> {
	if (!isForkSignupIpRestrictionEnabled()) return null;
	const config = await loadSignupIpConfig(db);
	if (!config.enabled) return null;

	const intel = await evaluateIpIntel(rootDir, ip);
	const evaluation = evaluateSignupIpPolicy(intel, config, ip);
	let logged = false;
	if (evaluation.decision !== 'allow' || evaluation.reasons.length > 0) {
		try {
			const now = new Date();
			const repo = db.getRepository(MiForkSignupIpLog);
			await db.query('DELETE FROM fork_signup_ip_log WHERE "expiresAt" < now()').catch(() => undefined);
			await repo.insert({
				id: logId(),
				ip: ip.slice(0, 128),
				country: intel.country,
				asn: intel.asn,
				asnOrg: intel.asnOrg,
				tor: intel.tor,
				spamhausDrop: intel.spamhausDrop,
				datacenter: intel.datacenter,
				vpn: intel.vpn,
				icloudPrivateRelay: intel.icloudPrivateRelay,
				action: evaluation.decision,
				reasons: evaluation.reasons,
				userId,
				createdAt: now,
				expiresAt: new Date(now.getTime() + config.logRetentionDays * 24 * 60 * 60 * 1000),
			});
			logged = true;
		} catch {
			logged = false;
		}
	}

	return {
		decision: evaluation.decision,
		reasons: evaluation.reasons,
		allowlisted: evaluation.allowlisted,
		intel,
		logged,
	};
}
