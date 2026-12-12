<script lang="ts">
import type {
  MapDesignTypeInterface,
  MapViewStateInterface,
} from '@mapconductor/js-sdk-core';

export type PostOfficeMapState = MapViewStateInterface<MapDesignTypeInterface<unknown>>;
</script>

<script setup lang="ts">
import { computed, markRaw, shallowRef, useId, watch, type Component, type PropType, type VNodeChild } from 'vue';
import { useRoute } from 'vue-router';
import type { GeoPoint, MapCameraPosition, MarkerTilingOptions } from '@mapconductor/js-sdk-core';
import MapViewContainer from '../../../MapViewContainer.vue';
import { SINGLETON_PROVIDERS, singletonMapIdForPath, type SingletonMapId } from '../../../singletonMaps';
import type { SingletonMapContent } from '../../../providers/singleton/types';

/**
 * The React example's PostOfficeMapProvider: the post office page gets a map of
 * its own (so it can pass `markerTilingOptions`), except on Google Maps, which
 * uses the shared map as in React.
 *
 * React spells out each provider's view and state here. This port reuses the
 * shared maps' provider modules (`providers/singleton/*SingletonView.vue`),
 * which create the same states (same design, same keys) and render the same
 * views, and the same placeholders when a key is missing. It only creates a
 * second state and view of its own. `markerTilingOptions` is not one of those
 * modules' props; it falls through to the map view at their root.
 *
 * The slot gets `mapViewState` (React's `children({ mapViewState, ... })`).
 */
const props = defineProps({
  cameraPosition: { type: Object as PropType<MapCameraPosition>, required: true },
  markerTilingOptions: Object as PropType<MarkerTilingOptions>,
  onMapClick: Function as PropType<(point: GeoPoint) => void>,
});
const slots = defineSlots<{ default(props: { mapViewState: PostOfficeMapState }): VNodeChild }>();

const owner = useId();
const route = useRoute();
const singletonId = computed(() => singletonMapIdForPath(route.path));
const isGoogle = computed(() => singletonId.value === 'google-2d' || singletonId.value === 'google-3d');

// Which provider module to use for the page's own map. React falls back to
// MapLibreMapView2D for anything it does not recognize, maplibre-3d included.
const dedicatedId = computed<SingletonMapId | null>(() => {
  if (isGoogle.value) return null;
  const id = singletonId.value;
  return !id || id === 'maplibre-3d' ? 'maplibre-2d' : id;
});

interface DedicatedMap {
  id: SingletonMapId;
  view: Component;
  state: PostOfficeMapState;
  props?: Record<string, unknown>;
}
const dedicated = shallowRef<DedicatedMap | null>(null);

watch(dedicatedId, async (id, _previous, onCleanup) => {
  let stale = false;
  onCleanup(() => { stale = true; });
  dedicated.value = null;
  if (!id) return;
  const entry = SINGLETON_PROVIDERS[id];
  const module = await entry.load();
  if (stale) return;
  // Plain objects: never let Vue wrap the state (VUE_PORT.md).
  const state = markRaw(module.createState(props.cameraPosition));
  dedicated.value = markRaw({ id, view: markRaw(module.default as Component), state, props: entry.props });
}, { immediate: true });

const content = computed<SingletonMapContent | null>(() => {
  const map = dedicated.value;
  if (!map) return null;
  return {
    owner,
    children: () => slots.default({ mapViewState: map.state }),
    onMapClick: props.onMapClick,
  };
});

// Google: the shared map, as in React's GoogleProvider.
const googleCamera = computed(() => ({
  lat: props.cameraPosition.position.latitude,
  lng: props.cameraPosition.position.longitude,
  zoom: props.cameraPosition.zoom,
}));
const googleState = shallowRef<PostOfficeMapState | null>(null);
</script>

<template>
  <MapViewContainer
    v-if="isGoogle"
    :initial-camera="googleCamera"
    @state-ready="state => (googleState = state)"
    @map-click="point => onMapClick?.(point)"
  >
    <slot v-if="googleState" :map-view-state="googleState" />
  </MapViewContainer>
  <component
    :is="dedicated.view"
    v-else-if="dedicated"
    :key="dedicated.id"
    v-bind="dedicated.props"
    :state="dedicated.state"
    :content="content"
    :marker-tiling-options="markerTilingOptions"
  />
</template>
