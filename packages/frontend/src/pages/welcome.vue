<!--
SPDX-FileCopyrightText: syuilo and misskey-project
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
<div v-if="instance">
	<XSetup v-if="instance.requireSetup"/>
	<!-- ririca: standalone（MissRirica）では、登録の導線を持つ独自の LP（iframe）の代わりに本家の入口を出す（ストア規約対応） -->
	<XEntranceClassic v-else-if="isStandaloneServing"/>
	<XEntrance v-else/>
</div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue';
import * as Misskey from 'misskey-js';
import XEntrance from './welcome.entrance.hana.vue';
import { instanceName, url } from '@@/js/config.js';
import XSetup from './welcome.setup.vue';
import XEntranceClassic from './welcome.entrance.classic.vue';
// import XEntranceClassic from './welcome.entrance.classic.vue';
// import XEntranceSimple from './welcome.entrance.simple.vue';
import { definePage } from '@/page.js';
import { fetchInstance } from '@/instance.js';

const isStandaloneServing = url !== window.location.origin && '__ririca' in window;

const instance = ref<Misskey.entities.MetaDetailed | null>(null);

fetchInstance(true).then((res) => {
	instance.value = res;
});

const headerActions = computed(() => []);

const headerTabs = computed(() => []);

definePage(() => ({
	title: instanceName,
	icon: null,
}));
</script>
