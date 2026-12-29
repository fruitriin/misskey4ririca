/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test } from 'vitest';
import {
	DEFAULT_EMAIL_VALIDATION_CONFIG,
	DEFAULT_SIGNUP_IP_CONFIG,
	normalizeEmailValidationConfig,
	normalizeSignupIpConfig,
} from './config.js';
import { evaluateSignupIpPolicy, type IpIntel } from './ip-intel.js';
import { validateEmailDomain } from './email-validation.js';

function intel(overrides: Partial<IpIntel> = {}): IpIntel {
	return {
		ip: '203.0.113.1',
		normalizedIp: '203.0.113.1',
		trusted: true,
		country: 'JP',
		asn: 64500,
		asnOrg: 'Example',
		tor: false,
		spamhausDrop: false,
		datacenter: false,
		vpn: false,
		icloudPrivateRelay: false,
		sourceAvailability: {
			country: true,
			asn: true,
			tor: true,
			spamhaus: true,
			vpn: true,
			datacenter: true,
			icloudPrivateRelay: true,
		},
		...overrides,
	};
}

describe('security config', () => {
	test('不正な値を既定値に丸める', () => {
		expect(normalizeSignupIpConfig({ enabled: 'yes', countryAction: 'nope', logRetentionDays: 99999 })).toMatchObject({
			enabled: false,
			countryAction: 'logOnly',
			logRetentionDays: 3650,
		});
		expect(normalizeSignupIpConfig({ countries: ['jp', ' JP ', ''], allowlistAsns: [13335, -1, 'x'] })).toMatchObject({
			countries: ['JP'],
			allowlistAsns: [13335],
		});
		expect(normalizeEmailValidationConfig({ enabled: true, disposableAction: 'block' })).toMatchObject({
			...DEFAULT_EMAIL_VALIDATION_CONFIG,
			enabled: true,
			disposableAction: 'block',
		});
	});
});

describe('signup IP policy', () => {
	test('初期設定は logOnly で拒否しない', () => {
		const result = evaluateSignupIpPolicy(intel({ tor: true }), { ...DEFAULT_SIGNUP_IP_CONFIG, enabled: true }, '203.0.113.1');
		expect(result.decision).toBe('logOnly');
		expect(result.reasons).toContain('tor');
	});

	test('国拒否・VPN でより強いアクションを選ぶ', () => {
		const config = normalizeSignupIpConfig({
			enabled: true,
			countryMode: 'allowlist',
			countries: ['US'],
			countryAction: 'block',
			vpnAction: 'logOnly',
		});
		const result = evaluateSignupIpPolicy(intel({ vpn: true }), config, '203.0.113.1');
		expect(result.decision).toBe('block');
		expect(result.reasons).toEqual(['countryNotAllowed', 'vpn']);
	});

	test('CIDR 許可リストは制限をバイパスする', () => {
		const config = normalizeSignupIpConfig({ enabled: true, allowlistCidrs: ['203.0.113.0/24'], torAction: 'block' });
		const result = evaluateSignupIpPolicy(intel({ tor: true }), config, '203.0.113.1');
		expect(result).toMatchObject({ decision: 'allow', allowlisted: true });
	});
});

describe('enhanced email validation', () => {
	test('形式不正は即座に拒否する', async () => {
		const result = await validateEmailDomain('/tmp', 'not-an-email', { ...DEFAULT_EMAIL_VALIDATION_CONFIG, enabled: true });
		expect(result).toMatchObject({ available: false, decision: 'block', reasons: ['format'] });
	});
});
