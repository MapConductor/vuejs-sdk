<script lang="ts">
import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import {
  HereMapDesign,
  HereMapView2D,
  useHereViewState,
  type HereViewStateInterface,
} from '@mapconductor/vue-for-here';

// HERE Maps API for JavaScript is loaded from HERE's CDN before this module is
// imported (see loadHere.ts and SingletonMaps.vue); the React example loads it
// in index.html for every page.

/** The state SingletonMaps creates once, when this provider is first visited. */
export function createState(cameraPosition: MapCameraPosition): HereViewStateInterface {
  return useHereViewState({ mapDesignType: HereMapDesign.NormalDay, cameraPosition });
}
</script>

<script setup lang="ts">
import type { PropType } from 'vue';
import { singletonViewProps, type SingletonMapContent } from './types';
import { SingletonMapChildren } from './SingletonMapChildren';

defineProps({
  state: { type: Object as PropType<HereViewStateInterface>, required: true },
  content: { type: Object as PropType<SingletonMapContent | null>, default: null },
});

// The platform must be created with the host page's own credentials. Created
// once here since this component, once mounted, is never unmounted.
const platform = new H.service.Platform({ apikey: import.meta.env.VITE_HERE_API_KEY ?? '' });
</script>

<template>
  <HereMapView2D v-bind="singletonViewProps(content)" :state="state" :platform="platform">
    <SingletonMapChildren :content="content" />
  </HereMapView2D>
</template>
