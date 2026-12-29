/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { lang } from '@@/js/config.js';

const messages = {
	ja: {
		title: '年末振り返り',
		bannerTitle: '2026年の振り返りを公開しました',
		bannerDescription: '1年の投稿やリアクションを画像にまとめられます。',
		bannerOpen: '見てみる',
		close: '閉じる',
		description: '今年の投稿を振り返って、シェアできる画像を作れます。',
		includeFollowers: 'フォロワー限定・ローカル限定の投稿も集計に含める',
		includeFollowersDescription: 'オンにすると集計対象が増えます。画像に埋め込む代表投稿は公開投稿だけです。',
		regenerate: '再集計する',
		regenerating: '再集計中...',
		generateImage: '画像を生成',
		generating: '画像を生成中...',
		regenerateImage: '画像を再生成',
		download: 'ダウンロード',
		share: 'ノートで共有',
		sharing: '準備中...',
		shareText: '{year}年の振り返り',
		loading: '集計中...',
		unavailable: '今は年末振り返りを利用できません。',
		unavailablePeriod: '年末振り返りは12月10日から1月31日まで利用できます。',
		empty: '集計できる投稿がありませんでした。',
		failed: '読み込みに失敗しました。',
		shareFailed: '共有の準備に失敗しました。',
		statPosts: '投稿数',
		statActiveDays: '活動日数',
		statStreak: '連続投稿',
		statReceived: 'もらったリアクション',
		days: '日',
		monthly: '月ごとの投稿',
		topTags: 'よく使ったタグ',
		givenReactions: '付けたリアクション',
		receivedReactions: 'もらったリアクション',
		highlightReacted: '最もリアクションされた投稿',
		highlightRenoted: '最もリノートされた投稿',
		highlightReplied: '最も返信された投稿',
		busiestDay: '最も投稿した日',
		tag: 'タグ',
		postedAt: '{month}月{day}日',
		noData: 'なし',
		imageAlt: '{year}年の振り返り画像',
		titleInImage: '{year}年 振り返り',
		poweredBy: 'Misskey',
		quotes: '引用',
		loadQuotes: '引用を読み込む',
		loadMore: 'もっと見る',
		noQuotes: '引用はありません。',
		tweetLoading: 'ポストを読み込み中...',
		tweetFailed: 'ポストを読み込めませんでした。',
		tweetOpenInX: 'X で開く',
	},
	en: {
		title: 'Year in Review',
		bannerTitle: 'Your 2026 recap is available',
		bannerDescription: 'Turn your posts and reactions into a shareable image.',
		bannerOpen: 'Open',
		close: 'Close',
		description: 'Look back on your year and create a shareable image.',
		includeFollowers: 'Include followers-only and local-only notes in stats',
		includeFollowersDescription: 'Representative posts embedded in the image are always public only.',
		regenerate: 'Recalculate',
		regenerating: 'Recalculating...',
		generateImage: 'Generate image',
		generating: 'Generating...',
		regenerateImage: 'Regenerate image',
		download: 'Download',
		share: 'Share in a note',
		sharing: 'Preparing...',
		shareText: 'My {year} recap',
		loading: 'Loading...',
		unavailable: 'Year in Review is not available now.',
		unavailablePeriod: 'Year in Review is available from December 10 to January 31.',
		empty: 'There were no posts to summarize.',
		failed: 'Failed to load.',
		shareFailed: 'Failed to prepare sharing.',
		statPosts: 'Posts',
		statActiveDays: 'Active days',
		statStreak: 'Longest streak',
		statReceived: 'Reactions received',
		days: 'd',
		monthly: 'Posts by month',
		topTags: 'Top tags',
		givenReactions: 'Reactions given',
		receivedReactions: 'Reactions received',
		highlightReacted: 'Most reacted post',
		highlightRenoted: 'Most renoted post',
		highlightReplied: 'Most replied post',
		busiestDay: 'Busiest day',
		tag: 'Tag',
		postedAt: '{month}/{day}',
		noData: 'None',
		imageAlt: 'Year in Review image for {year}',
		titleInImage: 'My {year} Recap',
		poweredBy: 'Misskey',
		quotes: 'Quotes',
		loadQuotes: 'Load quotes',
		loadMore: 'Load more',
		noQuotes: 'No quotes.',
		tweetLoading: 'Loading post...',
		tweetFailed: 'Failed to load the post.',
		tweetOpenInX: 'Open in X',
	},
} as const;

type MessageKey = keyof typeof messages.ja;

export function forkText(key: MessageKey, params?: Record<string, string | number>): string {
	const dict: Record<MessageKey, string> = lang.toLowerCase().startsWith('ja') ? messages.ja : messages.en;
	let text: string = dict[key] ?? messages.ja[key] ?? key;
	if (params != null) {
		for (const [k, v] of Object.entries(params)) {
			text = text.replaceAll(`{${k}}`, String(v));
		}
	}
	return text;
}
