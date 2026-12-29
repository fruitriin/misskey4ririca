/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import * as fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import ipaddr from 'ipaddr.js';
import type { HttpRequestService } from '@/core/HttpRequestService.js';
import { DEFAULT_SIGNUP_IP_CONFIG, pickStricterAction, type SecurityAction, type SignupIpConfig } from './config.js';

const SECURITY_DATA_DIR = '.fork-security';

export const IP_INTEL_SOURCES = {
	countryV4: { file: 'geoip2-ipv4.csv', url: 'https://raw.githubusercontent.com/datasets/geoip2-ipv4/main/data/geoip2-ipv4.csv', gzip: false, label: '国データ (IPv4)' },
	asnV4: { file: 'ip2asn-v4.tsv', url: 'https://iptoasn.com/data/ip2asn-v4.tsv.gz', gzip: true, label: 'ASN (IPv4)' },
	asnV6: { file: 'ip2asn-v6.tsv', url: 'https://iptoasn.com/data/ip2asn-v6.tsv.gz', gzip: true, label: 'ASN (IPv6)' },
	tor: { file: 'tor-exit.txt', url: 'https://check.torproject.org/torbulkexitlist', gzip: false, label: 'Tor exit list' },
	spamhausV4: { file: 'spamhaus-drop-v4.json', url: 'https://www.spamhaus.org/drop/drop_v4.json', gzip: false, label: 'Spamhaus DROP IPv4' },
	spamhausV6: { file: 'spamhaus-drop-v6.json', url: 'https://www.spamhaus.org/drop/drop_v6.json', gzip: false, label: 'Spamhaus DROP IPv6' },
	spamhausAsn: { file: 'spamhaus-asndrop.json', url: 'https://www.spamhaus.org/drop/asndrop.json', gzip: false, label: 'Spamhaus ASN DROP' },
	datacenterV4: { file: 'datacenter-ipv4.txt', url: 'https://raw.githubusercontent.com/X4BNet/lists_vpn/main/output/datacenter/ipv4.txt', gzip: false, label: 'データセンター IPv4' },
	datacenterV6: { file: 'datacenter-ipv6.txt', url: 'https://raw.githubusercontent.com/X4BNet/lists_vpn/main/output/datacenter/ipv6.txt', gzip: false, label: 'データセンター IPv6' },
	vpnV4: { file: 'vpn-ipv4.txt', url: 'https://raw.githubusercontent.com/X4BNet/lists_vpn/main/output/vpn/ipv4.txt', gzip: false, label: 'VPN IPv4' },
	vpnV6: { file: 'vpn-ipv6.txt', url: 'https://raw.githubusercontent.com/X4BNet/lists_vpn/main/output/vpn/ipv6.txt', gzip: false, label: 'VPN IPv6' },
	icloudRelay: { file: 'icloud-private-relay.csv', url: 'https://mask-api.icloud.com/egress-ip-ranges.csv', gzip: false, label: 'iCloud Private Relay' },
	disposable: { file: 'disposable-email-domains.txt', url: 'https://raw.githubusercontent.com/disposable-email-domains/disposable-email-domains/main/disposable_email_blocklist.conf', gzip: false, label: '使い捨てメールドメイン' },
} as const;

export type IpIntelSourceKey = keyof typeof IP_INTEL_SOURCES;

export function securityDataDir(rootDir: string): string {
	return resolve(rootDir, SECURITY_DATA_DIR);
}

type IpVersion = 4 | 6;
type RangeEntry = { start: bigint; end: bigint; value?: string; asn?: number; org?: string };
type RangeTable = { v4: RangeEntry[]; v6: RangeEntry[] };
type AsnEntry = { start: bigint; end: bigint; asn: number; org: string };
type LoadedIntel = {
	country: RangeTable;
	tor: RangeTable;
	spamhaus: RangeTable;
	spamhausAsn: Set<number>;
	datacenter: RangeTable;
	vpn: RangeTable;
	icloud: RangeTable;
	asn: { v4: AsnEntry[]; v6: AsnEntry[] };
	available: Record<string, boolean>;
};

export type IpIntel = {
	ip: string | null;
	normalizedIp: string | null;
	trusted: boolean;
	country: string | null;
	asn: number | null;
	asnOrg: string | null;
	tor: boolean;
	spamhausDrop: boolean;
	datacenter: boolean;
	vpn: boolean;
	icloudPrivateRelay: boolean;
	sourceAvailability: {
		country: boolean;
		asn: boolean;
		tor: boolean;
		spamhaus: boolean;
		vpn: boolean;
		datacenter: boolean;
		icloudPrivateRelay: boolean;
	};
};

function bytesToBigInt(bytes: number[]): bigint {
	let value = 0n;
	for (const byte of bytes) value = (value << 8n) | BigInt(byte);
	return value;
}

function parseIpString(ip: string): { version: IpVersion; value: bigint; normalized: string } | null {
	try {
		const parsed = ipaddr.process(ip.trim());
		const version: IpVersion = parsed.kind() === 'ipv4' ? 4 : 6;
		return { version, value: bytesToBigInt(parsed.toByteArray()), normalized: parsed.toNormalizedString() };
	} catch {
		return null;
	}
}

function parseCidr(cidr: string): { version: IpVersion; start: bigint; end: bigint } | null {
	try {
		const [addr, prefix] = ipaddr.parseCIDR(cidr.trim());
		const version: IpVersion = addr.kind() === 'ipv4' ? 4 : 6;
		const bits = version === 4 ? 32 : 128;
		if (prefix < 0 || prefix > bits) return null;
		const pok = BigInt(prefix);
		const value = bytesToBigInt(addr.toByteArray());
		const hostBits = BigInt(bits - prefix);
		const mask = hostBits === 0n ? ((1n << BigInt(bits)) - 1n) : (((1n << pok) - 1n) << hostBits);
		const start = value & mask;
		const end = start | (((1n << hostBits) - 1n));
		return { version, start, end };
	} catch {
		return null;
	}
}

function insertRange(table: RangeTable, version: IpVersion, start: bigint, end: bigint, extra: Partial<RangeEntry> = {}): void {
	const list = version === 4 ? table.v4 : table.v6;
	list.push({ start, end, ...extra });
}

function sortTable(table: RangeTable): void {
	const cmp = (a: RangeEntry, b: RangeEntry) => a.start < b.start ? -1 : a.start > b.start ? 1 : 0;
	table.v4.sort(cmp);
	table.v6.sort(cmp);
}

function findRange(entries: RangeEntry[], value: bigint): RangeEntry | null {
	let lo = 0;
	let hi = entries.length - 1;
	while (lo <= hi) {
		const mid = (lo + hi) >> 1;
		const item = entries[mid];
		if (value < item.start) hi = mid - 1;
		else if (value > item.end) lo = mid + 1;
		else return item;
	}
	return null;
}

function findAsn(entries: AsnEntry[], value: bigint): AsnEntry | null {
	let lo = 0;
	let hi = entries.length - 1;
	while (lo <= hi) {
		const mid = (lo + hi) >> 1;
		const item = entries[mid];
		if (value < item.start) hi = mid - 1;
		else if (value > item.end) lo = mid + 1;
		else return item;
	}
	return null;
}

function readFileIfExists(path: string): string | null {
	try {
		return fs.readFileSync(path, 'utf8');
	} catch {
		return null;
	}
}

function parseCidrLines(table: RangeTable, text: string | null): boolean {
	if (text == null) return false;
	for (const line of text.split('\n')) {
		const trimmed = line.trim();
		if (trimmed === '' || trimmed.startsWith('#') || trimmed.startsWith('//')) continue;
		const cidr = parseCidr(trimmed);
		if (cidr == null) continue;
		insertRange(table, cidr.version, cidr.start, cidr.end);
	}
	return true;
}

function parseJsonCidrs(table: RangeTable, text: string | null): boolean {
	if (text == null) return false;
	for (const line of text.split('\n')) {
		const trimmed = line.trim();
		if (!trimmed.startsWith('{')) continue;
		try {
			const obj = JSON.parse(trimmed) as { cidr?: unknown };
			if (typeof obj.cidr !== 'string') continue;
			const cidr = parseCidr(obj.cidr);
			if (cidr != null) insertRange(table, cidr.version, cidr.start, cidr.end);
		} catch {
			continue;
		}
	}
	return true;
}

function parseCsvFirstColumn(table: RangeTable, text: string | null): boolean {
	if (text == null) return false;
	for (const line of text.split('\n')) {
		const first = line.split(',')[0]?.trim() ?? '';
		const cidr = parseCidr(first);
		if (cidr != null) insertRange(table, cidr.version, cidr.start, cidr.end);
	}
	return true;
}

function parseAsnTsv(text: string | null): { v4: AsnEntry[]; v6: AsnEntry[] } | null {
	if (text == null) return null;
	const v4: AsnEntry[] = [];
	const v6: AsnEntry[] = [];
	for (const line of text.split('\n')) {
		const parts = line.split('\t');
		if (parts.length < 5) continue;
		const startStr = parts[0]?.trim() ?? '';
		const endStr = parts[1]?.trim() ?? '';
		const asn = Number(parts[2]);
		if (!Number.isInteger(asn) || asn <= 0) continue;
		const start = parseIpString(startStr);
		const end = parseIpString(endStr);
		if (start == null || end == null || start.version !== end.version) continue;
		const org = (parts[4] ?? '').trim().slice(0, 255);
		const entry = { start: start.value, end: end.value, asn, org };
		if (start.version === 4) v4.push(entry); else v6.push(entry);
	}
	v4.sort((a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : 0);
	v6.sort((a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : 0);
	return { v4, v6 };
}

function parseCountryCsv(text: string | null): RangeTable | null {
	if (text == null) return null;
	const lines = text.split('\n');
	if (lines.length < 2) return null;
	const header = (lines[0] ?? '').replace(/^\uFEFF/, '').split(',');
	const networkIdx = header.findIndex(name => name === 'network');
	const countryIdx = header.findIndex(name => name === 'country_iso_code');
	if (networkIdx < 0 || countryIdx < 0) return null;
	const table: RangeTable = { v4: [], v6: [] };
	for (const line of lines.slice(1)) {
		if (line.trim() === '') continue;
		const parts = line.split(',');
		const cidr = parseCidr(parts[networkIdx] ?? '');
		if (cidr == null) continue;
		const country = (parts[countryIdx] ?? '').trim().toUpperCase();
		insertRange(table, cidr.version, cidr.start, cidr.end, { value: country || undefined });
	}
	return table;
}

function parseSpamhausAsn(text: string | null): Set<number> {
	const set = new Set<number>();
	if (text == null) return set;
	for (const line of text.split('\n')) {
		if (!line.trim().startsWith('{')) continue;
		const match = /"asn"\s*:\s*"?AS?(\d+)/i.exec(line);
		if (match != null) set.add(Number(match[1]));
	}
	return set;
}

const loadedCache = new Map<string, Promise<LoadedIntel>>();

function loadIntel(rootDir: string): Promise<LoadedIntel> {
	const key = securityDataDir(rootDir);
	const cached = loadedCache.get(key);
	if (cached != null) return cached;
	const promise = (async () => {
		const dir = securityDataDir(rootDir);
		const read = (name: keyof typeof IP_INTEL_SOURCES) => readFileIfExists(resolve(dir, IP_INTEL_SOURCES[name].file));

		const country = parseCountryCsv(read('countryV4')) ?? { v4: [], v6: [] };
		sortTable(country);
		const tor: RangeTable = { v4: [], v6: [] };
		const torAvailable = parseCidrLines(tor, read('tor'));
		sortTable(tor);
		const spamhaus: RangeTable = { v4: [], v6: [] };
		const spamV4 = parseJsonCidrs(spamhaus, read('spamhausV4'));
		const spamV6 = parseJsonCidrs(spamhaus, read('spamhausV6'));
		sortTable(spamhaus);
		const spamhausAsn = parseSpamhausAsn(read('spamhausAsn'));
		const datacenter: RangeTable = { v4: [], v6: [] };
		const dcV4 = parseCidrLines(datacenter, read('datacenterV4'));
		const dcV6 = parseCidrLines(datacenter, read('datacenterV6'));
		sortTable(datacenter);
		const vpn: RangeTable = { v4: [], v6: [] };
		const vpnV4 = parseCidrLines(vpn, read('vpnV4'));
		const vpnV6 = parseCidrLines(vpn, read('vpnV6'));
		sortTable(vpn);
		const icloud: RangeTable = { v4: [], v6: [] };
		const icloudOk = parseCsvFirstColumn(icloud, read('icloudRelay'));
		sortTable(icloud);
		const asnV4 = parseAsnTsv(read('asnV4'));
		const asnV6 = parseAsnTsv(read('asnV6'));

		return {
			country,
			tor,
			spamhaus,
			spamhausAsn,
			datacenter,
			vpn,
			icloud,
			asn: { v4: asnV4?.v4 ?? [], v6: asnV6?.v6 ?? [] },
			available: {
				country: country.v4.length > 0,
				asn: asnV4 != null || asnV6 != null,
				tor: torAvailable && (tor.v4.length + tor.v6.length > 0 || read('tor') != null),
				spamhaus: spamV4 || spamV6 || spamhausAsn.size > 0,
				datacenter: dcV4 || dcV6,
				vpn: vpnV4 || vpnV6,
				icloudPrivateRelay: icloudOk,
			},
		};
	})();
	loadedCache.set(key, promise);
	return promise;
}

export async function evaluateIpIntel(rootDir: string, rawIp: string): Promise<IpIntel> {
	const parsed = parseIpString(rawIp);
	const data = await loadIntel(rootDir);
	const emptyIntel: IpIntel = {
		ip: rawIp,
		normalizedIp: parsed?.normalized ?? null,
		trusted: false,
		country: null,
		asn: null,
		asnOrg: null,
		tor: false,
		spamhausDrop: false,
		datacenter: false,
		vpn: false,
		icloudPrivateRelay: false,
		sourceAvailability: {
			country: data.available.country ?? false,
			asn: data.available.asn ?? false,
			tor: data.available.tor ?? false,
			spamhaus: data.available.spamhaus ?? false,
			vpn: data.available.vpn ?? false,
			datacenter: data.available.datacenter ?? false,
			icloudPrivateRelay: data.available.icloudPrivateRelay ?? false,
		},
	};
	if (parsed == null) return emptyIntel;

	let trusted = false;
	try {
		const parsedAddr = ipaddr.parse(parsed.normalized);
		trusted = parsedAddr.range() === 'unicast';
	} catch {
		trusted = false;
	}

	const version = parsed.version;
	const tableKey = version === 4 ? 'v4' : 'v6';
	const country = findRange(data.country[tableKey], parsed.value)?.value ?? null;
	const asnEntry = findAsn(version === 4 ? data.asn.v4 : data.asn.v6, parsed.value);
	const tor = findRange(data.tor[tableKey], parsed.value) != null;
	const spamhausDrop = findRange(data.spamhaus[tableKey], parsed.value) != null || (asnEntry != null && data.spamhausAsn.has(asnEntry.asn));
	const datacenter = findRange(data.datacenter[tableKey], parsed.value) != null;
	const vpn = findRange(data.vpn[tableKey], parsed.value) != null;
	const icloudPrivateRelay = findRange(data.icloud[tableKey], parsed.value) != null;

	return {
		...emptyIntel,
		trusted,
		country,
		asn: asnEntry?.asn ?? null,
		asnOrg: asnEntry?.org || null,
		tor,
		spamhausDrop,
		datacenter,
		vpn,
		icloudPrivateRelay,
	};
}

export type SignupIpEvaluation = {
	decision: SecurityAction;
	reasons: string[];
	allowlisted: boolean;
};

export function evaluateSignupIpPolicy(ipIntel: IpIntel, config: SignupIpConfig, rawIp: string): SignupIpEvaluation {
	if (!config.enabled) return { decision: 'allow', reasons: [], allowlisted: false };
	if (rawIp.trim() !== '') {
		const parsed = parseIpString(rawIp.trim());
		if (parsed != null && config.allowlistCidrs.some(cidr => {
			const normalizedCidr = cidr.includes('/') ? cidr : null;
			if (normalizedCidr == null) {
				const single = parseIpString(cidr.trim());
				return single != null && single.version === parsed.version && single.value === parsed.value;
			}
			const range = parseCidr(normalizedCidr);
			return range != null && range.version === parsed.version && range.start <= parsed.value && range.end >= parsed.value;
		})) {
			return { decision: 'allow', reasons: [], allowlisted: true };
		}
	}
	if (ipIntel.asn != null && config.allowlistAsns.includes(ipIntel.asn)) {
		return { decision: 'allow', reasons: [], allowlisted: true };
	}
	if (!ipIntel.trusted || ipIntel.normalizedIp == null) {
		return { decision: config.untrustedIpAction, reasons: ['untrustedIp'], allowlisted: false };
	}

	let decision: SecurityAction = 'allow';
	const reasons: string[] = [];
	const apply = (action: SecurityAction, reason: string) => {
		if (action === 'allow') return;
		if (!reasons.includes(reason)) reasons.push(reason);
		decision = pickStricterAction(decision, action);
	};

	if (config.countryMode !== 'disabled') {
		const country = ipIntel.country?.toUpperCase() ?? null;
		if (country == null) {
			if (!ipIntel.sourceAvailability.country) {
				if (config.dataFailureMode === 'closed') apply('block', 'countryDataUnavailable');
			} else {
				apply(config.unknownCountryAction, 'countryUnknown');
			}
		} else {
			const listed = config.countries.includes(country);
			if (config.countryMode === 'allowlist' && !listed) apply(config.countryAction, 'countryNotAllowed');
			if (config.countryMode === 'denylist' && listed) apply(config.countryAction, 'countryDenied');
		}
	}

	if (config.dataFailureMode === 'closed') {
		const highRiskMissing = (config.torAction !== 'allow' && !ipIntel.sourceAvailability.tor)
			|| (config.spamhausDropAction !== 'allow' && !ipIntel.sourceAvailability.spamhaus)
			|| (config.icloudRelayAction !== 'allow' && !ipIntel.sourceAvailability.icloudPrivateRelay);
		const softMissing = (config.vpnAction !== 'allow' && !ipIntel.sourceAvailability.vpn)
			|| (config.datacenterAction !== 'allow' && !ipIntel.sourceAvailability.datacenter);
		if (highRiskMissing) apply('block', 'dataUnavailable');
		else if (softMissing) apply('block', 'dataUnavailable');
	}

	if (ipIntel.tor) apply(config.torAction, 'tor');
	if (ipIntel.spamhausDrop) apply(config.spamhausDropAction, 'spamhausDrop');
	if (ipIntel.icloudPrivateRelay) apply(config.icloudRelayAction, 'icloudPrivateRelay');
	if (!ipIntel.icloudPrivateRelay && ipIntel.vpn) apply(config.vpnAction, 'vpn');
	if (!ipIntel.icloudPrivateRelay && ipIntel.datacenter) apply(config.datacenterAction, 'datacenter');

	return { decision, reasons, allowlisted: false };
}

export async function updateIpIntelData(rootDir: string, http: HttpRequestService): Promise<{ updated: string[]; failed: { name: string; error: string }[] }> {
	const dir = securityDataDir(rootDir);
	await fs.promises.mkdir(dir, { recursive: true, mode: 0o700 });
	const updated: string[] = [];
	const failed: { name: string; error: string }[] = [];
	for (const [name, source] of Object.entries(IP_INTEL_SOURCES)) {
		try {
			const res = await http.send(source.url, {
				method: 'GET',
				timeout: 120 * 1000,
				size: 256 * 1024 * 1024,
			});
			const raw = Buffer.from(await res.arrayBuffer());
			const data = source.gzip ? gunzipSync(raw) : raw;
			await fs.promises.writeFile(resolve(dir, source.file), data);
			updated.push(name);
		} catch (err) {
			failed.push({ name, error: err instanceof Error ? err.message : String(err) });
		}
	}
	loadedCache.delete(securityDataDir(rootDir));
	return { updated, failed };
}

export async function getIpIntelSourceStatus(rootDir: string): Promise<{ name: string; label: string; exists: boolean; size: number; updatedAt: string | null }[]> {
	const dir = securityDataDir(rootDir);
	const list = [];
	for (const [name, source] of Object.entries(IP_INTEL_SOURCES)) {
		if (name === 'disposable') continue;
		const stat = await fs.promises.stat(resolve(dir, source.file)).catch(() => null);
		list.push({
			name,
			label: source.label,
			exists: stat != null,
			size: stat?.size ?? 0,
			updatedAt: stat != null ? stat.mtime.toISOString() : null,
		});
	}
	return list;
}

export function defaultSignupIpConfig(): SignupIpConfig {
	return { ...DEFAULT_SIGNUP_IP_CONFIG };
}
