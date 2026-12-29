/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { StatusError } from '@/misc/status-error.js';
import type { HttpRequestService } from '@/core/HttpRequestService.js';
import type { FastifyReply, FastifyRequest } from 'fastify';

type TwitterMediaQuery = {
	url?: string;
};

const ALLOWED_HOSTS = new Set(['video.twimg.com']);

const PASSTHROUGH_HEADERS = [
	'accept-ranges',
	'content-length',
	'content-range',
	'content-type',
	'etag',
	'last-modified',
] as const;

export class ForkTwitterMediaHandler {
	constructor(
		private readonly httpRequestService: HttpRequestService,
	) {}

	public async handle(request: FastifyRequest<{ Querystring: TwitterMediaQuery }>, reply: FastifyReply) {
		const userAgent = request.headers['user-agent'];
		if (typeof userAgent !== 'string' || userAgent === '') {
			throw new StatusError('User-Agent is required', 400, 'User-Agent is required');
		}
		const url = request.query.url;
		if (typeof url !== 'string') {
			throw new StatusError('URL is required', 400, 'URL is required');
		}
		const urlObj = this.validateUrl(url);
		const headers: Record<string, string> = {
			'User-Agent': userAgent,
			'Accept': typeof request.headers.accept === 'string' ? request.headers.accept : '*/*',
		};
		if (typeof request.headers.range === 'string') {
			headers.Range = request.headers.range;
		}

		const res = await this.httpRequestService.send(urlObj.href, {
			method: 'GET',
			headers,
			timeout: 60000,
			size: 2 * 1024 * 1024 * 1024,
		}, {
			throwErrorWhenResponseNotOk: false,
			validators: [],
		});

		for (const name of PASSTHROUGH_HEADERS) {
			const value = res.headers.get(name);
			if (value != null) reply.header(name, value);
		}
		if (!reply.hasHeader('cache-control')) {
			reply.header('Cache-Control', res.status === 200 || res.status === 206 ? 'public, max-age=86400' : 'no-store');
		}
		reply.header('Content-Security-Policy', 'default-src \'none\'; media-src \'self\'');
		reply.header('X-Content-Type-Options', 'nosniff');
		reply.code(res.status);
		if (res.body == null) return reply.send();
		return reply.send(res.body);
	}

	private validateUrl(rawUrl: string): URL {
		let url: URL;
		try {
			url = new URL(rawUrl);
		} catch {
			throw new StatusError('Invalid URL', 400, 'Invalid URL');
		}
		if (url.protocol !== 'https:' || !ALLOWED_HOSTS.has(url.hostname) || url.username !== '' || url.password !== '') {
			throw new StatusError('Only Twitter video CDN URLs are allowed', 403, 'Rejected host');
		}
		return url;
	}
}
