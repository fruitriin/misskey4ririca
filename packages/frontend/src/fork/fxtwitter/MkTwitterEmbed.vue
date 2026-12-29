<!--
SPDX-FileCopyrightText: tpp57
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div v-if="loading" :class="$style.state">{{ forkText('tweetLoading') }}</div>
<div v-else-if="error != null" :class="$style.state">
	<i class="ti ti-alert-triangle"></i>
	<div>{{ forkText('tweetFailed') }}</div>
	<div :class="$style.errorDetail">{{ error }}</div>
</div>
<article v-else-if="tweet != null" :class="$style.tweet">
	<header :class="$style.header">
		<img :class="$style.avatar" :src="tweet.author.avatar_url" referrerpolicy="no-referrer" alt="">
		<div :class="$style.author">
			<a :class="$style.authorName" :href="authorUrl" target="_blank" rel="noopener noreferrer">
				{{ tweet.author.name }}
				<i v-if="tweet.author.verification?.verified" class="ti ti-rosette-discount-check-filled" :class="$style.verified"></i>
			</a>
			<a :class="$style.screenName" :href="authorUrl" target="_blank" rel="noopener noreferrer">@{{ tweet.author.screen_name }}</a>
		</div>
		<a :class="$style.openLink" :href="tweetUrl" target="_blank" rel="noopener noreferrer" :aria-label="forkText('tweetOpenInX')">
			<i class="ti ti-brand-x"></i>
		</a>
	</header>

	<div :class="$style.body">{{ tweet.text }}</div>

	<div v-if="photos.length > 0" :class="[$style.media, { [$style.mediaGrid]: photos.length > 1 }]">
		<img
			v-for="(photo, index) in photos"
			:key="photo.id ?? index"
			:class="$style.photo"
			:src="photo.url"
			:alt="photo.altText ?? ''"
			referrerpolicy="no-referrer"
			loading="lazy"
		>
	</div>
	<div v-if="videos.length > 0" :class="$style.videoList">
		<div v-for="(video, index) in videos" :key="video.id ?? index" :class="$style.videoWrap">
			<video
				:class="$style.video"
				:src="videoSource(video)"
				:poster="video.thumbnail_url"
				controls
				preload="none"
				playsinline
			></video>
		</div>
	</div>

	<div v-if="tweet.quote != null" :class="$style.quote">
		<div :class="$style.quoteAuthor">@{{ tweet.quote.author.screen_name }}</div>
		<div :class="$style.quoteText">{{ tweet.quote.text }}</div>
	</div>

	<footer :class="$style.footer">
		<div :class="$style.stats">
			<span v-if="tweet.replies != null"><i class="ti ti-message-circle"></i> {{ compactNumber(tweet.replies) }}</span>
			<span v-if="tweet.retweets != null"><i class="ti ti-repeat"></i> {{ compactNumber(tweet.retweets) }}</span>
			<span v-if="tweet.likes != null"><i class="ti ti-heart"></i> {{ compactNumber(tweet.likes) }}</span>
			<span v-if="tweet.views != null"><i class="ti ti-eye"></i> {{ compactNumber(tweet.views) }}</span>
		</div>
		<a :class="$style.date" :href="tweetUrl" target="_blank" rel="noopener noreferrer">
			{{ formatDate(tweet.created_timestamp) }}
		</a>
	</footer>
</article>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue';
import { forkText } from '@/fork/text.js';

type Verification = { verified?: boolean };
type Author = { name: string; screen_name: string; avatar_url: string; verification?: Verification };
type Photo = { id?: string; type: 'photo'; url: string; width?: number; height?: number; altText?: string };
type VideoVariant = { url: string; bitrate?: number; content_type?: string; container?: string; codec?: string };
type Video = {
	id?: string;
	type: 'video' | 'gif';
	url: string;
	thumbnail_url?: string;
	width?: number;
	height?: number;
	variants?: VideoVariant[];
	formats?: VideoVariant[];
};
type Media = Photo | Video;
type Tweet = {
	text: string;
	author: Author;
	created_timestamp: number;
	url?: string;
	media?: {
		all?: Media[];
		photos?: Photo[];
		videos?: Video[];
	};
	replies?: number;
	retweets?: number;
	likes?: number;
	views?: number;
	quote?: Tweet | null;
};
type FxTwitterResponse = {
	code: number;
	message?: string;
	tweet?: Tweet;
};

const props = defineProps<{
	tweetId: string;
	screenName: string;
}>();

const loading = ref(true);
const error = ref<string | null>(null);
const tweet = ref<Tweet | null>(null);

const authorUrl = computed(() => `https://x.com/${encodeURIComponent(tweet.value?.author.screen_name ?? props.screenName)}`);
const tweetUrl = computed(() => {
	const url = tweet.value?.url;
	return typeof url === 'string' && url.startsWith('https://') ? url : `https://x.com/${encodeURIComponent(props.screenName)}/status/${encodeURIComponent(props.tweetId)}`;
});
const photos = computed((): Photo[] => {
	const media = tweet.value?.media?.photos ?? tweet.value?.media?.all ?? [];
	return media.filter((item): item is Photo => item.type === 'photo');
});
const videos = computed((): Video[] => {
	const media = tweet.value?.media?.videos ?? tweet.value?.media?.all ?? [];
	return media.filter((item): item is Video => item.type === 'video' || item.type === 'gif');
});

function proxiedVideoUrl(raw: string): string | null {
	try {
		const url = new URL(raw);
		if (url.protocol !== 'https:' || url.hostname !== 'video.twimg.com' || url.username !== '' || url.password !== '') return null;
		return `/twitter-media?url=${encodeURIComponent(url.href)}`;
	} catch {
		return null;
	}
}

function videoSource(video: Video): string {
	const variants = [...(video.variants ?? []), ...(video.formats ?? [])]
		.filter(variant => {
			const mime = variant.content_type ?? (variant.container === 'mp4' ? 'video/mp4' : '');
			return mime === 'video/mp4' && variant.url !== '' && (variant.codec == null || variant.codec === 'h264' || variant.codec === 'avc1');
		})
		.sort((a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0));
	return proxiedVideoUrl(variants[0]?.url ?? video.url) ?? '';
}

function compactNumber(value: number): string {
	return Intl.NumberFormat(undefined, {
		notation: value >= 10000 ? 'compact' : 'standard',
		maximumFractionDigits: 1,
	}).format(value);
}

function formatDate(timestamp: number): string {
	if (!Number.isFinite(timestamp) || timestamp <= 0) return '';
	return new Date(timestamp * 1000).toLocaleString();
}

onMounted(async () => {
	loading.value = true;
	error.value = null;
	try {
		const response = await window.fetch(`https://api.fxtwitter.com/${encodeURIComponent(props.screenName)}/status/${encodeURIComponent(props.tweetId)}`);
		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		const data = await response.json() as FxTwitterResponse;
		if (data.code !== 200 || data.tweet == null) throw new Error(data.message ?? 'Failed to fetch post');
		tweet.value = data.tweet;
	} catch (err) {
		error.value = err instanceof Error ? err.message : String(err);
	} finally {
		loading.value = false;
	}
});
</script>

<style lang="scss" module>
.tweet {
	max-width: 550px;
	margin: 0 auto;
	padding: 14px 16px 12px;
	background: var(--MI_THEME-panel);
	border: solid 1px var(--MI_THEME-divider);
	border-radius: var(--MI-radius);
	color: var(--MI_THEME-fg);
}

.header {
	display: flex;
	align-items: center;
	gap: 10px;
}

.avatar {
	width: 42px;
	height: 42px;
	border-radius: 50%;
	object-fit: cover;
	flex-shrink: 0;
}

.author {
	display: flex;
	flex-direction: column;
	min-width: 0;
	flex: 1;
	line-height: 1.25;
}

.authorName {
	display: flex;
	align-items: center;
	gap: 4px;
	font-weight: 700;
	color: inherit;
	text-decoration: none;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.screenName {
	color: var(--MI_THEME-fgTransparentWeak);
	text-decoration: none;
}

.verified {
	color: var(--MI_THEME-accent);
}

.openLink {
	padding: 6px;
	color: var(--MI_THEME-fgTransparentWeak);
}

.body {
	margin-top: 12px;
	white-space: pre-wrap;
	overflow-wrap: anywhere;
	line-height: 1.55;
}

.media {
	margin-top: 12px;
	display: grid;
	gap: 6px;
	overflow: hidden;
	border-radius: 12px;
}

.mediaGrid {
	grid-template-columns: repeat(2, minmax(0, 1fr));
}

.photo {
	display: block;
	width: 100%;
	max-height: 420px;
	object-fit: cover;
	background: var(--MI_THEME-bg);
}

.videoList {
	margin-top: 12px;
	display: grid;
	gap: 8px;
}

.videoWrap {
	overflow: hidden;
	border-radius: 12px;
	background: #000;
}

.video {
	display: block;
	width: 100%;
	max-height: 420px;
}

.quote {
	margin-top: 12px;
	padding: 10px 12px;
	border: solid 1px var(--MI_THEME-divider);
	border-radius: 12px;
}

.quoteAuthor {
	font-weight: 600;
	color: var(--MI_THEME-fgTransparentWeak);
}

.quoteText {
	margin-top: 4px;
	white-space: pre-wrap;
	overflow-wrap: anywhere;
}

.footer {
	margin-top: 12px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 10px;
	color: var(--MI_THEME-fgTransparentWeak);
	font-size: 88%;
}

.stats {
	display: flex;
	flex-wrap: wrap;
	gap: 14px;
}

.date {
	color: inherit;
	text-decoration: none;
}

.state {
	padding: 16px;
	text-align: center;
	color: var(--MI_THEME-fgTransparentWeak);
}

.errorDetail {
	margin-top: 4px;
	font-size: 80%;
}
</style>
