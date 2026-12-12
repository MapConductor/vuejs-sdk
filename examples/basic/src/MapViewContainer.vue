<script setup lang="ts">
import { computed, shallowRef, useId, useSlots, watch, watchEffect, type PropType } from 'vue';
import { useRoute } from 'vue-router';
import type {
  CameraRestriction,
  CircleTilingOptions,
  GeoPoint,
  GeoRectBounds,
  MapCameraPosition,
  MapViewStyle,
  MarkerTilingOptions,
  PolylineTilingOptions,
} from '@mapconductor/js-sdk-core';
import { DEFAULT_CAMERA, type InitialCamera } from './common';
import { singletonMapIdForPath, useSingletonMaps, type AnyMapViewState, type SingletonMapId } from './singletonMaps';
import { useInitialCameraPosition } from './providers/useInitialCameraPosition';

/**
 * Where a sample page puts its map: the Vue port of the React example's
 * MapViewContainer (with its SingletonProviderView / SingletonMapSlot /
 * useSingletonMapState).
 *
 * Renders nothing itself. It finds the provider's shared map from the URL
 * (SingletonMaps.vue), resets it, moves it to `initialCamera`, and hands it
 * the default slot (the page's overlays, ControlPanel, ...) and the per-page
 * settings below. When the page leaves, or the provider in the URL changes,
 * the content is withdrawn, so restriction / style / tiling options revert.
 *
 * Callbacks are props, as in js-sdk-vue: write them `@map-click`,
 * `@state-ready`, `@camera-move-end`, ...
 */
const props = defineProps({
  initialCamera: { type: Object as PropType<InitialCamera>, default: () => DEFAULT_CAMERA },
  onMapClick: Function as PropType<(point: GeoPoint) => void>,
  onCameraMoveStart: Function as PropType<(camera: MapCameraPosition) => void>,
  onCameraMove: Function as PropType<(camera: MapCameraPosition) => void>,
  onCameraMoveEnd: Function as PropType<(camera: MapCameraPosition) => void>,
  /** Accepted for parity with React; marker tiling is provider-wide on a shared map. */
  markerTilingOptions: Object as PropType<MarkerTilingOptions>,
  onStateReady: Function as PropType<(state: AnyMapViewState) => void>,
  /**
   * Restricts panning/zooming so the viewport cannot leave this rectangle.
   * Applied to the shared singleton instance at runtime and cleared when the
   * page unmounts, so it never leaks into other pages for that provider.
   */
  restrictBounds: Object as PropType<GeoRectBounds>,
  /** 矩形だけでなく minZoom / maxZoom も指定したいページ向け。restrictBounds より優先。 */
  cameraRestriction: { type: Object as PropType<CameraRestriction | null>, default: undefined },
  /** 地図の見た目そのもの。`createVectorStyle()` が作る。 */
  mapStyle: { type: Object as PropType<MapViewStyle | null>, default: undefined },
  onStyleDiagnostics: Function as PropType<(diagnostics: readonly string[]) => void>,
  /** When the shared map draws this page's polylines as tiles (the default when omitted). */
  polylineTilingOptions: Object as PropType<PolylineTilingOptions>,
  /** When the shared map draws this page's circles as tiles (the default when omitted). */
  circleTilingOptions: Object as PropType<CircleTilingOptions>,
});

const owner = useId();
const slots = useSlots();
// Stable for the page's lifetime: the shared map calls it to render the slot.
const children = () => slots.default?.();

const route = useRoute();
const singletons = useSingletonMaps();
const id = computed(() => singletonMapIdForPath(route.path));
const cameraPosition = useInitialCameraPosition(() => props.initialCamera);
// The SDK normalizes `restrictBounds` / `minZoom` / `maxZoom` into a single
// CameraRestriction, so a page that only needs a rectangle can pass just that.
const cameraRestriction = computed(
  () => props.cameraRestriction ?? (props.restrictBounds ? { bounds: props.restrictBounds } : null),
);

/** The shared state for the current id, once its provider has loaded. */
const ready = shallowRef<{ id: SingletonMapId; state: AnyMapViewState } | null>(null);

// useSingletonMapState: reset the shared instance to its defaults, then apply
// this page's camera — on entry, on a provider change, and when the camera changes.
watch([id, cameraPosition], async ([currentId, camera], _previous, onCleanup) => {
  let stale = false;
  onCleanup(() => { stale = true; });
  if (!currentId) {
    ready.value = null;
    return;
  }
  const state = await singletons.ensureState(currentId);
  if (stale) return;
  singletons.resetMapState(currentId);
  state.moveCameraTo(camera, 0);
  if (ready.value?.state !== state) ready.value = { id: currentId, state };
}, { immediate: true });

watch(() => ready.value?.state, state => {
  if (state) props.onStateReady?.(state);
});

// SingletonMapSlot: hand the slot and the per-page settings to the shared map.
// Registered after the camera is set, so a map created now starts there.
// Re-registered when a setting changes; withdrawn on leave (the effect stops).
watchEffect(onCleanup => {
  const target = ready.value;
  if (!target || target.id !== id.value) return;
  singletons.register(target.id, {
    owner,
    children,
    onMapClick: props.onMapClick,
    onCameraMoveStart: props.onCameraMoveStart,
    onCameraMove: props.onCameraMove,
    onCameraMoveEnd: props.onCameraMoveEnd,
    cameraRestriction: cameraRestriction.value,
    mapStyle: props.mapStyle,
    onStyleDiagnostics: props.onStyleDiagnostics,
    polylineTilingOptions: props.polylineTilingOptions,
    circleTilingOptions: props.circleTilingOptions,
  });
  onCleanup(() => singletons.unregister(target.id, owner));
});
</script>

<template>
  <div v-if="!id">No provider can be detected</div>
</template>
