<script lang="ts">
import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import { LongdoDesign, LongdoMapView2D, useLongdoViewState, type LongdoViewStateInterface } from '@mapconductor/vue-for-longdo';

/** The state SingletonMaps creates once, when this provider is first visited. */
export function createState(cameraPosition: MapCameraPosition): LongdoViewStateInterface {
  return useLongdoViewState({ apiKey: import.meta.env.VITE_LONGDO || '', mapDesignType: LongdoDesign.Normal, cameraPosition });
}
</script>

<script setup lang="ts">
import type { PropType } from 'vue';
import { singletonViewProps, type SingletonMapContent } from './types';
import { SingletonMapChildren } from './SingletonMapChildren';

defineProps({
  state: { type: Object as PropType<LongdoViewStateInterface>, required: true },
  content: { type: Object as PropType<SingletonMapContent | null>, default: null },
});
</script>

<template>
  <div v-if="!state.apiKey" class="sample-map-placeholder" role="status">
    Add VITE_LONGDO to examples/basic/.env to load the Longdo map.
  </div>
  <LongdoMapView2D v-else v-bind="singletonViewProps(content)" :state="state">
    <SingletonMapChildren :content="content" />
  </LongdoMapView2D>
</template>
