/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { getCustomEmojiImagePath } from '@@/js/emoji-name.js';
import { customEmojisMap } from '@/custom-emojis.js';
import { getProxiedImageUrl } from '@/utility/media-proxy.js';
import { forkText } from '@/fork/text.js';
import type { AnnualRecapHighlight, AnnualRecapRanking, AnnualRecapStats } from './types.js';

const WIDTH = 1280;
const HEIGHT = 720;
const FONT = '"Noto Sans JP", "Hiragino Sans", "Yu Gothic", "Meiryo", sans-serif';

type RenderOptions = {
	stats: AnnualRecapStats;
	year: number;
	name: string | null;
	username: string;
};

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
	ctx.beginPath();
	ctx.moveTo(x + r, y);
	ctx.arcTo(x + w, y, x + w, y + h, r);
	ctx.arcTo(x + w, y + h, x, y + h, r);
	ctx.arcTo(x, y + h, x, y, r);
	ctx.arcTo(x, y, x + w, y, r);
	ctx.closePath();
}

function panel(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
	roundRect(ctx, x, y, w, h, 18);
	ctx.fillStyle = 'rgba(255, 255, 255, 0.075)';
	ctx.fill();
	ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
	ctx.lineWidth = 1;
	ctx.stroke();
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
	if (ctx.measureText(text).width <= maxWidth) return text;
	let result = text;
	while (result.length > 0 && ctx.measureText(`${result}…`).width > maxWidth) {
		result = result.slice(0, -1);
	}
	return `${result}…`;
}

function drawTextLines(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines: number): void {
	const clean = text.replace(/\r/g, '').trim();
	if (clean === '') return;
	const chars = [...clean];
	const lines: string[] = [];
	let line = '';
	for (const char of chars) {
		if (char === '\n') {
			lines.push(line);
			line = '';
			if (lines.length >= maxLines) break;
			continue;
		}
		const candidate = line + char;
		if (ctx.measureText(candidate).width > maxWidth && line !== '') {
			lines.push(line);
			line = char;
			if (lines.length >= maxLines) break;
		} else {
			line = candidate;
		}
	}
	if (lines.length < maxLines && line !== '') lines.push(line);
	for (const [i, value] of lines.entries()) {
		const suffix = i === maxLines - 1 && lines.join('').length < clean.length ? '…' : '';
		ctx.fillText(value + suffix, x, y + i * lineHeight);
	}
}

function getCustomEmojiUrl(name: string): string | null {
	const match = /^:([^:@]+):$/.exec(name);
	if (match == null) return null;
	return customEmojisMap.get(match[1])?.url ?? getCustomEmojiImagePath(match[1], null);
}

function loadImage(url: string): Promise<HTMLImageElement | null> {
	return new Promise(resolve => {
		const image = new Image();
		image.crossOrigin = 'anonymous';
		image.onload = () => resolve(image);
		image.onerror = () => resolve(null);
		image.src = getProxiedImageUrl(url, 'emoji');
	});
}

async function loadReactionImages(reactions: AnnualRecapRanking[]): Promise<Map<string, HTMLImageElement>> {
	const images = new Map<string, HTMLImageElement>();
	await Promise.all(reactions.slice(0, 5).map(async item => {
		const url = getCustomEmojiUrl(item.name);
		if (url == null) return;
		const image = await loadImage(url);
		if (image != null) images.set(item.name, image);
	}));
	return images;
}

function drawRanking(ctx: CanvasRenderingContext2D, title: string, items: AnnualRecapRanking[], x: number, y: number, width: number, images?: Map<string, HTMLImageElement>): void {
	ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
	ctx.font = `600 17px ${FONT}`;
	ctx.fillText(title, x, y);
	if (items.length === 0) {
		ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
		ctx.font = `500 18px ${FONT}`;
		ctx.fillText(forkText('noData'), x, y + 30);
		return;
	}
	for (const [i, item] of items.slice(0, 5).entries()) {
		const rowY = y + 30 + i * 24;
		const countText = String(item.count);
		ctx.font = `500 18px ${FONT}`;
		const countWidth = Math.ceil(ctx.measureText(countText).width);
		const contentWidth = Math.max(32, width - countWidth - 10);
		const image = images?.get(item.name);
		if (image != null) {
			ctx.drawImage(image, x, rowY - 16, 20, 20);
		} else {
			ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
			ctx.fillText(truncateText(ctx, item.name, contentWidth), x, rowY);
		}
		ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
		ctx.textAlign = 'right';
		ctx.fillText(countText, x + width, rowY);
		ctx.textAlign = 'left';
	}
}

function drawHighlight(ctx: CanvasRenderingContext2D, title: string, highlight: AnnualRecapHighlight | null, x: number, y: number, width: number, height: number): void {
	panel(ctx, x, y, width, height);
	ctx.fillStyle = '#9b8cff';
	ctx.font = `700 17px ${FONT}`;
	ctx.fillText(title, x + 16, y + 30);

	ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
	ctx.font = `500 19px ${FONT}`;
	if (highlight == null) {
		ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
		ctx.fillText(forkText('noData'), x + 16, y + 70);
		return;
	}
	if (highlight.cw != null) {
		ctx.fillStyle = 'rgba(255, 210, 120, 0.95)';
		ctx.fillText(truncateText(ctx, `CW: ${highlight.cw}`, width - 32), x + 16, y + 68);
		ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
		ctx.font = `500 16px ${FONT}`;
		ctx.fillText('本文は画像に含まれません', x + 16, y + 100);
	} else {
		drawTextLines(ctx, highlight.text ?? '', x + 16, y + 64, width - 32, 26, 4);
	}

	const date = new Date(highlight.postedAt);
	ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
	ctx.font = `500 15px ${FONT}`;
	ctx.fillText(forkText('postedAt', { month: date.getUTCMonth() + 1, day: date.getUTCDate() }), x + 16, y + height - 42);
	const counts = `♥ ${highlight.reactionCount}  🔁 ${highlight.renoteCount}  💬 ${highlight.repliesCount}`;
	ctx.textAlign = 'right';
	ctx.fillText(counts, x + width - 16, y + height - 42);
	ctx.textAlign = 'left';
}

export async function renderAnnualRecapImage(options: RenderOptions): Promise<Blob> {
	const { stats, year, name, username } = options;
	const canvas = window.document.createElement('canvas');
	canvas.width = WIDTH;
	canvas.height = HEIGHT;
	const ctx = canvas.getContext('2d');
	if (ctx == null) throw new Error('Canvas is not available');

	const reactionImages = await loadReactionImages(stats.reactions);

	const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
	gradient.addColorStop(0, '#17112f');
	gradient.addColorStop(0.55, '#2b1946');
	gradient.addColorStop(1, '#4a1f4f');
	ctx.fillStyle = gradient;
	ctx.fillRect(0, 0, WIDTH, HEIGHT);

	// decorative circles
	ctx.fillStyle = 'rgba(255, 160, 220, 0.10)';
	ctx.beginPath();
	ctx.arc(1140, 80, 180, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = 'rgba(140, 150, 255, 0.10)';
	ctx.beginPath();
	ctx.arc(80, 680, 240, 0, Math.PI * 2);
	ctx.fill();

	ctx.fillStyle = '#ffffff';
	ctx.font = `800 42px ${FONT}`;
	ctx.fillText(forkText('titleInImage', { year }), 48, 74);
	ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
	ctx.font = `500 22px ${FONT}`;
	const displayName = name ?? username;
	ctx.fillText(truncateText(ctx, `${displayName} (@${username})`, 900), 50, 112);

	// stat cards
	const cardGap = 16;
	const cardWidth = (WIDTH - 96 - cardGap * 3) / 4;
	const cards: [string, string][] = [
		[forkText('statPosts'), String(stats.notesCount)],
		[forkText('statActiveDays'), `${stats.activeDays}${forkText('days')}`],
		[forkText('statStreak'), `${stats.longestStreak}${forkText('days')}`],
		[forkText('statReceived'), String(stats.totalReceivedReactions)],
	];
	for (const [i, [label, value]] of cards.entries()) {
		const x = 48 + i * (cardWidth + cardGap);
		panel(ctx, x, 140, cardWidth, 104);
		ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
		ctx.font = `600 17px ${FONT}`;
		ctx.fillText(label, x + 18, 170);
		ctx.fillStyle = '#ffffff';
		ctx.font = `800 38px ${FONT}`;
		ctx.fillText(value, x + 18, 218);
	}

	// monthly chart + rankings
	panel(ctx, 48, 264, 720, 170);
	ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
	ctx.font = `600 18px ${FONT}`;
	ctx.fillText(forkText('monthly'), 66, 294);
	const maxMonth = Math.max(1, ...stats.months);
	const chartX = 70;
	const chartY = 310;
	const chartW = 680;
	const chartH = 96;
	for (let i = 0; i < 12; i++) {
		const count = stats.months[i] ?? 0;
		const barH = Math.max(2, (count / maxMonth) * chartH);
		const barW = 34;
		const x = chartX + i * (chartW / 12) + (chartW / 12 - barW) / 2;
		ctx.fillStyle = count > 0 ? '#a994ff' : 'rgba(255, 255, 255, 0.12)';
		roundRect(ctx, x, chartY + chartH - barH, barW, barH, 6);
		ctx.fill();
		ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
		ctx.font = `500 13px ${FONT}`;
		ctx.textAlign = 'center';
		ctx.fillText(String(i + 1), x + barW / 2, chartY + chartH + 16);
		ctx.textAlign = 'left';
	}
	if (stats.busiestDay != null) {
		ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
		ctx.font = `500 15px ${FONT}`;
		ctx.textAlign = 'right';
		ctx.fillText(`${forkText('busiestDay')}: ${stats.busiestDay.month}/${stats.busiestDay.day} (${stats.busiestDay.count})`, 750, 294);
		ctx.textAlign = 'left';
	}

	panel(ctx, 784, 264, 448, 170);
	drawRanking(ctx, forkText('topTags'), stats.topTags.map(x => ({ ...x, name: `#${x.name}` })), 802, 290, 198);
	drawRanking(ctx, forkText('givenReactions'), stats.reactions, 1012, 290, 202, reactionImages);

	// highlights
	const hGap = 16;
	const hY = 452;
	const hH = 224;
	const hW = (WIDTH - 96 - hGap * 2) / 3;
	drawHighlight(ctx, forkText('highlightReacted'), stats.mostReacted, 48, hY, hW, hH);
	drawHighlight(ctx, forkText('highlightRenoted'), stats.mostRenoted, 48 + hW + hGap, hY, hW, hH);
	drawHighlight(ctx, forkText('highlightReplied'), stats.mostReplied, 48 + (hW + hGap) * 2, hY, hW, hH);

	ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
	ctx.font = `500 14px ${FONT}`;
	ctx.textAlign = 'right';
	ctx.fillText(forkText('poweredBy'), WIDTH - 48, HEIGHT - 20);
	ctx.textAlign = 'left';

	return await new Promise<Blob>((resolve, reject) => {
		canvas.toBlob(blob => {
			if (blob == null) reject(new Error('Failed to create image'));
			else resolve(blob);
		}, 'image/png');
	});
}
