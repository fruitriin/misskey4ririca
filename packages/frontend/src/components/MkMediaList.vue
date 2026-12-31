<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div :class="$style.root">
	<div v-if="medias.nonPreviewable.length > 0" :class="$style.files">
		<XBanner v-for="media in medias.nonPreviewable" :key="media.id" :media="media"/>
	</div>
	<div v-if="count > 0" :class="$style.container">
		<div
			ref="gallery"
			:class="carousel ? [$style.carousel, { [$style.scrollable]: count > 1 }] : [
				$style.medias,
				...(prefer.s.showMediaListByGridInWideArea ? [$style.gridInWideArea] : []),
				count === 1 ? [$style.n1, {
					[$style.n116_9]: prefer.s.mediaListWithOneImageAppearance === '16_9',
					[$style.n11_1]: prefer.s.mediaListWithOneImageAppearance === '1_1',
					[$style.n12_3]: prefer.s.mediaListWithOneImageAppearance === '2_3',
				}] : count === 2 ? $style.n2 : count === 3 ? $style.n3 : count === 4 ? $style.n4 : $style.nMany,
			]"
			@scroll.passive="onScroll"
		>
			<template v-for="(media, i) in medias.previewable">
				<XAudio
					v-if="media.type.startsWith('audio')"
					:key="`audio:${media.id}`"
					:ref="(comp) => { mediaComponents.set(media.id, comp as InstanceType<typeof XAudio> | null); }"
					:class="$style.media"
					:audio="media"
					@mediaClick="onMediaClick(media)"
				/>
				<XVideo
					v-if="media.type.startsWith('video')"
					:key="`video:${media.id}`"
					:ref="(comp) => { mediaComponents.set(media.id, comp as InstanceType<typeof XVideo> | null); }"
					:class="$style.media"
					:video="media"
					@mediaClick="onMediaClick(media)"
				/>
				<XImage
					v-else-if="media.type.startsWith('image')"
					:key="`image:${media.id}`"
					:ref="(comp) => { mediaComponents.set(media.id, comp as InstanceType<typeof XImage> | null); }"
					:marker="`${markerId}:${media.id}`"
					:disableImageLink="true"
					:class="$style.media"
					:image="media"
					:raw="raw"
					:backdrop="carousel"
					:large="carousel && i <= furthestIndex + 1"
					@mediaClick="onMediaClick(media)"
				/>
			</template>
		</div>
		<template v-if="carousel && count > 1">
			<div :class="$style.counter">{{ currentIndex + 1 }}/{{ count }}</div>
			<button class="_button" :class="[$style.nav, $style.navPrev]" :aria-disabled="currentIndex === 0" :aria-label="i18n.ts._mediaCarousel.previous" @click.stop="scrollToIndex(currentIndex - 1)"><i class="ti ti-chevron-left"></i></button>
			<button class="_button" :class="[$style.nav, $style.navNext]" :aria-disabled="currentIndex === count - 1" :aria-label="i18n.ts._mediaCarousel.next" @click.stop="scrollToIndex(currentIndex + 1)"><i class="ti ti-chevron-right"></i></button>
		</template>
	</div>
	<div v-if="carousel && count > 1" :class="$style.dots" aria-hidden="true">
		<span v-for="i in count" :key="i" :class="[$style.dot, { [$style.dotActive]: i - 1 === currentIndex }]"></span>
	</div>
</div>
</template>

<script lang="ts" setup>
import { computed, markRaw, onActivated, onMounted, onUnmounted, ref, useTemplateRef } from 'vue';
import * as Misskey from 'misskey-js';
import type { Content } from '@/components/MkLightbox.item.vue';
import type { MediaComponentExposes } from '@/types/media-component.js';
import XBanner from '@/components/MkMediaBanner.vue';
import XAudio from '@/components/MkMediaAudio.vue';
import XImage from '@/components/MkMediaImage.vue';
import XVideo from '@/components/MkMediaVideo.vue';
import * as os from '@/os.js';
import { prefer } from '@/preferences.js';
import { i18n } from '@/i18n.js';
import { isPreviewable, getType } from '@/utility/lightbox.js';
import { genId } from '@/utility/id.js';

const props = defineProps<{
	mediaList: Misskey.entities.DriveFile[];
	user?: Misskey.entities.User | null; // DriveFileのuserはnullになることがある。その場合に使用する所有者情報
	raw?: boolean;
	carousel?: boolean; // 1枚ずつ横スワイプで見せる
}>();

const gallery = useTemplateRef('gallery');
const medias = computed(() => {
	const previewable: Misskey.entities.DriveFile[] = [];
	const nonPreviewable: Misskey.entities.DriveFile[] = [];
	for (const file of props.mediaList) {
		if (isPreviewable(file.type)) {
			previewable.push(file);
		} else {
			nonPreviewable.push(file);
		}
	}

	return {
		previewable,
		nonPreviewable,
	};
});
const mediaComponents = new Map<string, MediaComponentExposes | null>();
const count = computed(() => medias.value.previewable.length);
const markerId = genId();
const currentIndex = ref(0);
const furthestIndex = ref(0); // 全部の画像を最初から元の解像度で読み込まないよう、見た位置を覚えておく

function onScroll() {
	if (!props.carousel || gallery.value == null || gallery.value.clientWidth === 0) return;
	const index = Math.round(gallery.value.scrollLeft / gallery.value.clientWidth);
	currentIndex.value = Math.max(0, Math.min(index, count.value - 1));
	furthestIndex.value = Math.max(furthestIndex.value, currentIndex.value);
}

function scrollToIndex(index: number, behavior: ScrollBehavior = prefer.s.animation ? 'smooth' : 'instant') {
	if (gallery.value == null || index < 0 || index >= count.value) return;
	gallery.value.scrollTo({ left: gallery.value.clientWidth * index, behavior });
}

/** カルーセルの枠の比率。1枚目に合わせつつ、極端に縦長・横長にならないようにする */
function getCarouselAspectRatio(): string {
	const { width, height } = medias.value.previewable[0]?.properties ?? {};
	if (!width || !height) return '1 / 1';

	const min = count.value > 1 ? 4 / 5 : {
		'expand': 4 / 5,
		'16_9': 16 / 9,
		'1_1': 1,
		'2_3': 2 / 3,
	}[prefer.s.mediaListWithOneImageAppearance];
	return `${Math.max(min, Math.min(width / height, 1.91))} / 1`;
}

async function calcAspectRatio() {
	if (!gallery.value) return;

	if (props.carousel) {
		gallery.value.style.aspectRatio = getCarouselAspectRatio();
		return;
	}

	const img = props.mediaList[0];

	if (props.mediaList.length !== 1 || !(img.properties.width && img.properties.height)) {
		gallery.value.style.aspectRatio = '';
		return;
	}

	const ratioMax = (ratio: number) => {
		if (img.properties.width == null || img.properties.height == null) return '';
		return `${Math.max(ratio, img.properties.width / img.properties.height).toString()} / 1`;
	};

	switch (prefer.s.mediaListWithOneImageAppearance) {
		case '16_9':
			gallery.value.style.aspectRatio = ratioMax(16 / 9);
			break;
		case '1_1':
			gallery.value.style.aspectRatio = ratioMax(1 / 1);
			break;
		case '2_3':
			gallery.value.style.aspectRatio = ratioMax(2 / 3);
			break;
		default:
			gallery.value.style.aspectRatio = '';
			break;
	}
}

onMounted(() => {
	calcAspectRatio();

	if (gallery.value == null) return; // TSを黙らすため
});

// KeepAliveから復帰するとスクロール位置が失われるので、表示中だった画像に戻す
onActivated(() => {
	if (props.carousel) scrollToIndex(currentIndex.value, 'instant');
});

onUnmounted(() => {
	mediaComponents.clear();
});

function onMediaClick(file: Misskey.entities.DriveFile) {
	if (prefer.s.imageNewTab) {
		window.open(file.url, '_blank');
		return;
	}
	openGallery(file.id);
}

async function openGallery(id?: string) {
	if (id == null) {
		const firstImage = medias.value.previewable[currentIndex.value];
		if (firstImage == null) return;
		id = firstImage.id;
	}

	const getElementByMarker = (marker: string) => {
		if (gallery.value == null) return null;
		const found = gallery.value.querySelector(`[data-marker="${marker}"]`) as HTMLElement | null;
		if (found == null) return null;
		return markRaw(found);
	};

	for (const component of mediaComponents.values()) {
		component?.pause?.();
	}

	const contents = medias.value.previewable.map<Content>(media => ({
		id: media.id,
		type: getType(media.type),
		url: media.url,
		thumbnailUrl: media.thumbnailUrl,
		width: media.properties.width,
		height: media.properties.height,
		filename: media.name,
		file: media,
		sourceElement: getElementByMarker(`${markerId}:${media.id}`),
		initialTime: mediaComponents.get(media.id)?.getCurrentTime?.(),
	}));

	const initiallyRevealedContentIds = contents
		.filter(content => mediaComponents.get(content.id)?.isRevealed() === true)
		.map(content => content.id);

	const { dispose } = await os.popupAsyncWithDialog(import('@/components/MkLightbox.vue').then(x => x.default), {
		defaultIndex: contents.findIndex(conten => conten.id === id),
		contents: contents,
		initiallyRevealedContentIds,
		user: props.user,
	}, {
		closed: () => dispose(),
	});
}

defineExpose({
	openGallery,
});
</script>

<style lang="scss" module>
.root {
	container-type: inline-size;
}

.files {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(150px, 100%), 1fr));
	gap: 8px;

	& + .container {
		margin-top: 8px;
	}
}

.container {
	position: relative;
	width: 100%;
}

.medias {
	display: grid;
	grid-gap: 8px;

	height: 100%;
	width: 100%;

	&.n1 {
		grid-template-rows: 1fr;

		// default but fallback (expand)
		min-height: 64px;
		max-height: clamp(
			64px,
			50cqh,
			min(360px, 50vh)
		);

		&.n116_9 {
			min-height: initial;
			max-height: initial;
			aspect-ratio: 16 / 9; // fallback
		}

		&.n11_1{
			min-height: initial;
			max-height: initial;
			aspect-ratio: 1 / 1; // fallback
		}

		&.n12_3 {
			min-height: initial;
			max-height: initial;
			aspect-ratio: 2 / 3; // fallback
		}
	}

	&.n2 {
		aspect-ratio: 16/9;
		grid-template-columns: 1fr 1fr;
		grid-template-rows: 1fr;
	}

	&.n3 {
		aspect-ratio: 16/9;
		grid-template-columns: 1fr 0.5fr;
		grid-template-rows: 1fr 1fr;

		> .media:nth-child(1) {
			grid-row: 1 / 3;
		}

		> .media:nth-child(3) {
			grid-column: 2 / 3;
			grid-row: 2 / 3;
		}
	}

	&.n4 {
		aspect-ratio: 16/9;
		grid-template-columns: 1fr 1fr;
		grid-template-rows: 1fr 1fr;
	}

	&.nMany {
		grid-template-columns: 1fr 1fr;

		> .media {
			aspect-ratio: 16/9;
		}
	}
}

.media {
	overflow: hidden; // clipにするとバグる
	border-radius: 8px;
	cursor: zoom-in;
}

.carousel {
	display: flex;
	width: 100%;
	max-height: calc(100svh / 3); // 縦長の画像は切り抜かず、この高さに全体を収める
	overflow: hidden;

	// 1枚のときまでスクロール可能にすると、画像上でのタブ切り替えのスワイプが効かなくなる
	&.scrollable {
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}

	&::-webkit-scrollbar {
		display: none;
	}

	> .media {
		flex: 0 0 100%;
		min-width: 0;
		height: 100%;
		border-radius: 0;
		scroll-snap-align: start;
		scroll-snap-stop: always;
	}
}

.counter,
.nav {
	position: absolute;
	z-index: 2;
	color: #fff;
	background: rgba(0, 0, 0, 0.5);
	border-radius: 999px;
}

.counter {
	top: 10px;
	right: 38px; // 右上の「隠す」ボタンを避ける
	padding: 3px 9px;
	font-size: 0.8em;
	pointer-events: none;
}

.nav {
	top: calc(50% - 16px);
	width: 32px;
	height: 32px;

	// 端に着いたときにフォーカスを失わないよう、要素は残したまま隠す
	&[aria-disabled="true"] {
		opacity: 0;
		pointer-events: none;
	}
}

.navPrev {
	left: 10px;
}

.navNext {
	right: 10px;
}

// タッチ端末ではスワイプで操作するので、画像を隠さないようにする
@media (hover: none) {
	.nav:not(:focus-visible) {
		opacity: 0;
		pointer-events: none;
	}
}

.dots {
	display: flex;
	justify-content: center;
	gap: 5px;
	padding-top: 10px;
}

.dot {
	width: 6px;
	height: 6px;
	border-radius: 999px;
	background: var(--MI_THEME-fg);
	opacity: 0.25;
}

.dotActive {
	background: var(--MI_THEME-accent);
	opacity: 1;
}

@container (min-width: 500px) {
	.medias.gridInWideArea {
		display: grid;
		aspect-ratio: auto;
		grid-template-columns: repeat(4, 1fr);
		grid-template-rows: auto;
		grid-gap: 8px;

		> .media {
			aspect-ratio: 1 / 1;
		}
	}
}
</style>
