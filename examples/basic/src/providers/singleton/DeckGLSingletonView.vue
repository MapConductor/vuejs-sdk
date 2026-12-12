<script lang="ts">
import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import {
  DeckGLDesign,
  DeckGLMapView,
  useDeckGLMapViewState,
  type DeckGLMapViewStateInterface,
} from '@mapconductor/vue-for-deckgl';

// deck.gl は読み込み時に `globalThis.deck` を取り合う（Longdo の web SDK が自前の
// deck.gl 8 系を積んでいる）。このモジュールは deck.gl を初めて開いたときにだけ
// 読み込まれるので、deck.gl の地図を出さないページでは評価されない。

/** The state SingletonMaps creates once, when this provider is first visited. */
export function createState(cameraPosition: MapCameraPosition): DeckGLMapViewStateInterface {
  return useDeckGLMapViewState({ mapDesignType: DeckGLDesign.Standard, cameraPosition });
}
</script>

<script setup lang="ts">
import type { PropType } from 'vue';
import { singletonViewProps, type SingletonMapContent } from './types';
import { SingletonMapChildren } from './SingletonMapChildren';

defineProps({
  state: { type: Object as PropType<DeckGLMapViewStateInterface>, required: true },
  content: { type: Object as PropType<SingletonMapContent | null>, default: null },
});
</script>

<template>
  <DeckGLMapView v-bind="singletonViewProps(content)" :state="state">
    <SingletonMapChildren :content="content" />
  </DeckGLMapView>
</template>
