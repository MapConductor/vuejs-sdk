<script setup lang="ts">
import { computed, markRaw, shallowRef, useId, useSlots, watch, type Component, type PropType } from 'vue';
import { useRoute } from 'vue-router';
import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import MapViewContainer from '../../MapViewContainer.vue';
import { SINGLETON_PROVIDERS } from '../../singletonMaps';
import type { AnyMapViewState, SingletonMapContent } from '../../providers/singleton/types';
import { heatmapLayerMapForPath } from './heatmapLayerMaps';

/**
 * The React page's per-provider page components and its `renderMapView`: the
 * page gets a map of its own (with React's design for each provider), except on
 * Google Maps, which uses the shared map. The default slot is the page's
 * overlays (React's `children`). Same approach as PostOfficeMapProvider.vue.
 */
const props = defineProps({
  cameraPosition: { type: Object as PropType<MapCameraPosition>, required: true },
});
const slots = useSlots();

const owner = useId();
const route = useRoute();
const pageMap = computed(() => heatmapLayerMapForPath(route.path));

interface DedicatedMap {
  key: string;
  view: Component;
  state: AnyMapViewState;
  props?: Record<string, unknown>;
}
const dedicated = shallowRef<DedicatedMap | null>(null);

watch(pageMap, async (map, _previous, onCleanup) => {
  let stale = false;
  onCleanup(() => { stale = true; });
  dedicated.value = null;
  if (!map) return;
  const entry = SINGLETON_PROVIDERS[map.view];
  const module = await entry.load();
  const state = await map.createState(props.cameraPosition);
  if (stale) return;
  // Plain objects: never let Vue wrap the state (VUE_PORT.md).
  dedicated.value = markRaw({
    key: map.view,
    view: markRaw(module.default as Component),
    state: markRaw(state),
    props: entry.props,
  });
}, { immediate: true });

const content = computed<SingletonMapContent | null>(() =>
  dedicated.value ? { owner, children: () => slots.default?.() } : null);

// Google: the shared map, as in React's GoogleHeatmapLayerPage.
const googleCamera = computed(() => ({
  lat: props.cameraPosition.position.latitude,
  lng: props.cameraPosition.position.longitude,
  zoom: props.cameraPosition.zoom,
}));
</script>

<template>
  <MapViewContainer v-if="!pageMap" :initial-camera="googleCamera">
    <slot />
  </MapViewContainer>
  <component
    :is="dedicated.view"
    v-else-if="dedicated"
    :key="dedicated.key"
    v-bind="dedicated.props"
    :state="dedicated.state"
    :content="content"
  />
</template>
