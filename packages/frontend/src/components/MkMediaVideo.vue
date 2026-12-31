<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div
	:class="[
		$style.root,
		(video.isSensitive && prefer.s.highlightSensitiveMedia) && $style.sensitive,
	]"
	@contextmenu.stop="onContextmenu"
>
	<button v-if="hide" :class="$style.hidden" @click="reveal">
		<div :class="$style.hiddenTextWrapper">
			<b v-if="video.isSensitive" style="display: block;"><i class="ti ti-eye-exclamation"></i> {{ i18n.ts.sensitive }}{{ prefer.s.dataSaver.media ? ` (${i18n.ts.video}${video.size ? ' ' + bytes(video.size) : ''})` : '' }}</b>
			<b v-else style="display: block;"><i class="ti ti-movie"></i> {{ prefer.s.dataSaver.media && video.size ? bytes(video.size) : i18n.ts.video }}</b>
			<span style="display: block;">{{ i18n.ts.clickToShow }}</span>
		</div>
	</button>

	<div v-else-if="!started" :class="$style.videoRoot">
		<img
			v-if="video.thumbnailUrl"
			:class="$style.video"
			:src="video.thumbnailUrl"
			:alt="video.comment ?? undefined"
		/>
		<video
			v-else
			:class="$style.video"
			:alt="video.comment"
			preload="metadata"
		>
			<source :src="video.url">
		</video>
		<button class="_button" :class="[$style.playIconWrapper, $style.playButton]" :aria-label="i18n.ts._mediaControls.play" @click="start" @keydown.enter.stop @keydown.space.stop>
			<span :class="$style.playIcon">
				<i class="ti ti-player-play"></i>
			</span>
		</button>
		<button :class="[$style.menu, $style.menuBottom]" class="_button" :aria-label="i18n.ts.menu" @click.stop="showMenu" @keydown.stop><i class="ti ti-dots" style="vertical-align: middle;" aria-hidden="true"></i></button>
		<button :class="[$style.menu, $style.menuTop]" class="_button" :aria-label="i18n.ts.hide" @click.stop="hide = true" @keydown.stop><i class="ti ti-eye-off" style="vertical-align: middle;" aria-hidden="true"></i></button>
	</div>
	<div
		v-else
		:class="[$style.videoRoot, { [$style.controlsHidden]: isPlaying && !controlsShowing }]"
		@pointermove="onPointermove"
		@keydown.enter.stop
		@keydown.space.stop
	>
		<video
			ref="videoEl"
			:class="$style.video"
			:style="aspectRatio != null ? { aspectRatio } : undefined"
			:src="video.url"
			:poster="video.thumbnailUrl ?? undefined"
			:alt="video.comment"
			:controls="prefer.s.useNativeUiForVideoAudioPlayer"
			playsinline
			@click="prefer.s.useNativeUiForVideoAudioPlayer ? undefined : onSurfaceClick()"
		></video>
		<div v-if="isBuffering || !isPlaying" :class="[$style.playIconWrapper, $style.passive]">
			<MkLoading v-if="isBuffering"/>
			<div v-else-if="!prefer.s.useNativeUiForVideoAudioPlayer" :class="$style.playIcon">
				<i class="ti ti-player-play"></i>
			</div>
		</div>
		<div v-if="!prefer.s.useNativeUiForVideoAudioPlayer" :class="[$style.controls, $style.autoHide]" @click.stop @focusin="showControls" @pointerdown="showControls" @input="showControls">
			<XControl v-model:volume="volume" compact expandable @expand="expand"/>
		</div>
		<button v-if="prefer.s.useNativeUiForVideoAudioPlayer" :class="[$style.menu, $style.menuTopLeft]" class="_button" :aria-label="i18n.ts._mediaControls.expand" @click.stop="expand" @keydown.stop><i class="ti ti-maximize" style="vertical-align: middle;" aria-hidden="true"></i></button>
		<button :class="[$style.menu, $style.menuTop, $style.autoHide]" class="_button" :aria-label="i18n.ts.hide" @click.stop="hide = true"><i class="ti ti-eye-off" style="vertical-align: middle;" aria-hidden="true"></i></button>
	</div>
</div>
</template>

<script lang="ts" setup>
import { computed, ref, useTemplateRef } from 'vue';
import * as Misskey from 'misskey-js';
import type { MediaComponentExposes } from '@/types/media-component.js';
import bytes from '@/filters/bytes.js';
import { i18n } from '@/i18n.js';
import { prefer } from '@/preferences.js';
import * as os from '@/os.js';
import { getFileMenu } from '@/utility/get-file-menu.js';
import { shouldHideFileByDefault, canRevealFile } from '@/utility/sensitive-file.js';
import { useInlineMediaPlayer } from '@/composables/use-inline-media-player.js';
import XControl from '@/components/MkLightbox.item.controls.vue';

const props = defineProps<{
	video: Misskey.entities.DriveFile;
}>();

const emit = defineEmits<{
	(event: 'mediaClick'): void; // ビューアーで開く
}>();

// eslint-disable-next-line vue/no-setup-props-reactivity-loss
const hide = ref(shouldHideFileByDefault(props.video));
const volume = ref(0.25);
const videoEl = useTemplateRef('videoEl');
const {
	started,
	isPlaying,
	isBuffering,
	controlsShowing,
	start,
	showControls,
	onSurfaceClick,
	pause,
	getCurrentTime,
} = useInlineMediaPlayer(videoEl, { hide, pauseWhenOffscreen: true });

function expand() {
	pause();
	emit('mediaClick');
}

async function reveal() {
	if (!(await canRevealFile(props.video))) {
		return;
	}

	hide.value = false;
}

const aspectRatio = computed(() => {
	const { width, height } = props.video.properties;
	return width && height ? `${width} / ${height}` : null;
});

function onPointermove(ev: PointerEvent) {
	if (ev.pointerType !== 'touch') showControls();
}

function showMenu(ev: PointerEvent) {
	os.popupMenu(getFileMenu(props.video, (newHide) => { hide.value = newHide; }), (ev.currentTarget ?? ev.target ?? undefined) as HTMLElement | undefined);
}

function onContextmenu(ev: PointerEvent) {
	os.contextMenu(getFileMenu(props.video, (newHide) => { hide.value = newHide; }), ev);
}

defineExpose<MediaComponentExposes>({
	isRevealed: () => !hide.value,
	pause,
	getCurrentTime,
});
</script>

<style lang="scss" module>
.root {
	container-type: inline-size;
	position: relative;
	overflow: clip;

	&:focus-visible {
		outline: none;
	}

	&:hover {
		.playIcon {
			scale: 1.2;
		}
	}
}

.sensitive {
	position: relative;

	&::after {
		content: "";
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		border-radius: inherit;
		box-shadow: inset 0 0 0 4px var(--MI_THEME-warn);
	}
}

.hidden {
	width: 100%;
	height: 100%;
	background: #000;
	border: none;
	outline: none;
	font: inherit;
	color: inherit;
	cursor: pointer;
	padding: 12px 0;
	display: flex;
	align-items: center;
	justify-content: center;
}

.hiddenTextWrapper {
	text-align: center;
	font-size: 0.8em;
	color: #fff;
}

.videoRoot {
	background: #000;
	position: relative;
	width: 100%;
	height: 100%;
	object-fit: contain;
	cursor: pointer;
}

.video {
	display: block;
	height: 100%;
	width: 100%;
	object-fit: contain;
}

.playIconWrapper {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	display: grid;
	place-items: center;
}

.playIcon {
	display: grid;
	place-items: center;
	width: 50px;
	height: 50px;
	border-radius: 100%;
	font-size: 120%;
	background: var(--MI_THEME-accent);
	color: var(--MI_THEME-fgOnAccent);
	scale: 1;
	transition: scale 100ms ease;
}

.menu {
	display: block;
	position: absolute;
	background-color: rgba(0, 0, 0, 0.3);
	-webkit-backdrop-filter: var(--MI-blur, blur(15px));
	backdrop-filter: var(--MI-blur, blur(15px));
	color: #fff;
	font-size: 0.8em;
	width: 28px;
	height: 28px;
	text-align: center;
}

.menuBottom {
	border-radius: 8px 0 8px 0;
	bottom: 0;
	right: 0;
}

.menuTop {
	border-radius: 0 8px 0 8px;
	top: 0;
	right: 0;
}

.menuTopLeft {
	border-radius: 8px 0 8px 0;
	top: 0;
	left: 0;
}

.playButton {
	color: inherit;

	&:focus-visible {
		outline: solid 2px var(--MI_THEME-focus);
		outline-offset: -2px;
	}
}

.passive {
	pointer-events: none;
}

.controls {
	position: absolute;
	z-index: 1;
	left: 0;
	right: 0;
	bottom: 0;
	padding: 0 6px 2px;
	background: color(from var(--MI_THEME-panel) srgb r g b / 0.9); // 黒い映像の上でも読めるよう濃いめにする
	color: var(--MI_THEME-fg);
	font-size: 12px;
	cursor: default;
}

.autoHide {
	transition: opacity 0.2s ease;
}

.controlsHidden .autoHide:not(:has(:focus-visible), :focus-visible) {
	opacity: 0;
	pointer-events: none;
}
</style>
